import { count, desc, eq } from "drizzle-orm";
import { db } from "../App";
import { action, actionPerformance, relationship } from "../persistence/schema";

export const MAX_RELATIONSHIP_SCORE = 100;

function clampRelationshipScore(score: number) {
  return Math.max(0, Math.min(MAX_RELATIONSHIP_SCORE, score));
}

function readEntities<T>(operation: string, read: () => T[]) {
  try {
    const entities = read();
    console.debug(`[relationship_service] ${operation} succeeded: ${entities.length} entities read.`);
    return entities;
  } catch (error) {
    console.debug(`[relationship_service] ${operation} failed: 0 entities read.`, error);
    throw error;
  }
}

function changeEntities<T>(operation: string, verb: string, change: () => T) {
  try {
    const result = change();
    const counts = result as { changes?: number; rowsAffected?: number };
    const count = counts.changes ?? counts.rowsAffected ?? 0;
    console.debug(`[relationship_service] ${operation} succeeded: ${count} entities ${verb}.`);
    return result;
  } catch (error) {
    console.debug(`[relationship_service] ${operation} failed: 0 entities ${verb}.`, error);
    throw error;
  }
}

export function addRelationship(name: string, type: string, score: number) {
  return changeEntities("addRelationship", "created", () =>
    db.insert(relationship).values({
      name,
      type,
      score: clampRelationshipScore(score),
    }).run(),
  );
}

export function getRelationships() {
  return readEntities("getRelationships", () => db.select().from(relationship).all());
}

export function deleteRelationship(id: number) {
  return changeEntities("deleteRelationship", "deleted", () =>
    db.delete(relationship).where(eq(relationship.id, id)).run(),
  );
}

export function addAction(
  name: string,
  relationshipId: number,
  reward: number,
  expirationDate: Date | null,
) {
  return changeEntities("addAction", "created", () =>
    db.insert(action).values({ name, relationshipId, reward, expirationDate }).run(),
  );
}

export function getActions() {
  return readEntities("getActions", () => db.select().from(action).all());
}

export function getActionsByRelationship(relationshipId: number) {
  return readEntities("getActionsByRelationship", () =>
    db.select()
      .from(action)
      .where(eq(action.relationshipId, relationshipId))
      .all(),
  );
}

export function deleteAction(id: number) {
  return changeEntities("deleteAction", "deleted", () =>
    db.delete(action).where(eq(action.id, id)).run(),
  );
}

export function performAction(actionId: number) {
  return changeEntities("performAction", "recorded", () =>
    db.transaction((tx) => {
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
        performedAt: new Date(),
        scoreBefore,
        scoreDelta: scoreAfter - scoreBefore,
        scoreAfter,
      }).run();
    }),
  );
}

export function getActionPerformancesByRelationship(relationshipId: number) {
  return readEntities("getActionPerformancesByRelationship", () =>
    db.select()
      .from(actionPerformance)
      .where(eq(actionPerformance.relationshipId, relationshipId))
      .orderBy(desc(actionPerformance.performedAt))
      .all(),
  );
}

export function getActionPerformanceCount(actionId: number) {
  return readEntities("getActionPerformanceCount", () =>
    db.select({ value: count() })
      .from(actionPerformance)
      .where(eq(actionPerformance.actionId, actionId))
      .all(),
  )[0]?.value ?? 0;
}

