import { eq } from "drizzle-orm";
import { db } from "../App";
import { action, relationship } from "../persistence/schema";

export function addRelationship(name: string, type: string, score: number) {
  return db.insert(relationship).values({ name, type, score });
}

export function getRelationships() {
  return db.select().from(relationship).all();
}

export function deleteRelationship(id: number) {
  return db.delete(relationship).where(eq(relationship.id, id));
}

export function addAction(
  name: string,
  relationshipId: number,
  reward: number,
  expirationDate: Date,
) {
  return db.insert(action).values({ name, relationshipId, reward, expirationDate });
}

export function getActions() {
  return db.select().from(action).all();
}

export function getActionsByRelationship(relationshipId: number) {
  return db.select()
    .from(action)
    .where(eq(action.relationshipId, relationshipId))
    .all();
}

export function deleteAction(id: number) {
  return db.delete(action).where(eq(action.id, id));
}

