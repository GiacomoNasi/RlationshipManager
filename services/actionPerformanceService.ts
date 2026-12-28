import { count, desc, eq } from "drizzle-orm";
import { db } from "../persistence/database";
import { action, actionPerformance, relationship } from "../persistence/schema";
import { clampRelationshipScore } from "./relationshipService";
import { refreshRelationshipScore } from "./scoreDecayService";
import { changeEntities, readEntities } from "./serviceHelpers";

export function performAction(actionId: number) {
  return changeEntities("actionPerformanceService", "performAction", "recorded", () => {
    const selectedAction = db.select()
      .from(action)
      .where(eq(action.id, actionId))
      .get();

    if (!selectedAction) {
      throw new Error("Action not found.");
    }

    const performedAt = new Date();
    refreshRelationshipScore(selectedAction.relationshipId, performedAt);

    return db.transaction((tx) => {
      const selectedAction = tx.select()
        .from(action)
        .where(eq(action.id, actionId))
        .get();

      if (!selectedAction) {
        throw new Error("Action not found.");
      }

      const selectedRelationship = tx.select()
        .from(relationship)
        .where(eq(relationship.id, selectedAction.relationshipId))
        .get();

      if (!selectedRelationship) {
        throw new Error("Relationship not found.");
      }

      const scoreBefore = selectedRelationship.score;
      const scoreAfter = clampRelationshipScore(scoreBefore + selectedAction.reward);

      tx.update(relationship)
        .set({ score: scoreAfter })
        .where(eq(relationship.id, selectedAction.relationshipId))
        .run();

      return tx.insert(actionPerformance).values({
        relationshipId: selectedAction.relationshipId,
        actionId: selectedAction.id,
        actionName: selectedAction.name,
        eventType: "completion",
        performedAt,
        scoreBefore,
        scoreDelta: scoreAfter - scoreBefore,
        scoreAfter,
      }).run();
    });
  });
}

export function getActionPerformancesByRelationship(relationshipId: number) {
  return readEntities("actionPerformanceService", "getActionPerformancesByRelationship", () =>
    db.select()
      .from(actionPerformance)
      .where(eq(actionPerformance.relationshipId, relationshipId))
      .orderBy(desc(actionPerformance.performedAt))
      .all(),
  );
}

export function getActionPerformanceCount(actionId: number) {
  return readEntities("actionPerformanceService", "getActionPerformanceCount", () =>
    db.select({ value: count() })
      .from(actionPerformance)
      .where(eq(actionPerformance.actionId, actionId))
      .all(),
  )[0]?.value ?? 0;
}
