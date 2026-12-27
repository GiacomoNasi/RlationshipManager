import { eq } from "drizzle-orm";
import { db } from "../App";
import { relationship } from "../persistence/schema";
import { changeEntities, readEntities } from "./serviceHelpers";

export const MAX_RELATIONSHIP_SCORE = 100;

export function clampRelationshipScore(score: number) {
  return Math.max(0, Math.min(MAX_RELATIONSHIP_SCORE, score));
}

export function addRelationship(name: string, type: string, score: number) {
  return changeEntities("relationshipService", "addRelationship", "created", () =>
    db.insert(relationship).values({
      name,
      type,
      score: clampRelationshipScore(score),
    }).run(),
  );
}

export function getRelationships() {
  return readEntities("relationshipService", "getRelationships", () =>
    db.select().from(relationship).all(),
  );
}

export function deleteRelationship(id: number) {
  return changeEntities("relationshipService", "deleteRelationship", "deleted", () =>
    db.delete(relationship).where(eq(relationship.id, id)).run(),
  );
}

