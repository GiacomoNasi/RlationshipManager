import { eq } from "drizzle-orm";
import { db } from "../App";
import { relationship } from "../persistence/schema";

export function addRelationship(name: string, type: string, score: number) {
  return db.insert(relationship).values({ name, type, score });
}

export function getRelationships() {
  return db.select().from(relationship).all();
}

export function deleteRelationship(id: number) {
  return db.delete(relationship).where(eq(relationship.id, id));
}