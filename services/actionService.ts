import { eq } from "drizzle-orm";
import { db } from "../persistence/database";
import { action } from "../persistence/schema";
import { changeEntities, readEntities } from "./serviceHelpers";

export function addAction(
  name: string,
  relationshipId: number,
  reward: number,
  expirationDate: Date | null,
) {
  return changeEntities("actionService", "addAction", "created", () =>
    db.insert(action).values({ name, relationshipId, reward, expirationDate }).run(),
  );
}

export function getActions() {
  return readEntities("actionService", "getActions", () => db.select().from(action).all());
}

export function getActionsByRelationship(relationshipId: number) {
  return readEntities("actionService", "getActionsByRelationship", () =>
    db.select()
      .from(action)
      .where(eq(action.relationshipId, relationshipId))
      .all(),
  );
}

export function deleteAction(id: number) {
  return changeEntities("actionService", "deleteAction", "deleted", () =>
    db.delete(action).where(eq(action.id, id)).run(),
  );
}
