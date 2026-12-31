import { eq } from 'drizzle-orm';
import { db } from '../persistence/database';
import { actionPerformance, relationship } from '../persistence/schema';
import { calculateLinearDecay, type ScoreState } from '../domain/scoreDecay';
import { changeEntities, readEntities } from './serviceHelpers';

export function calculateScoreAt(
  scoreState: ScoreState,
  relationshipType: string,
  at: Date,
) {
  return calculateLinearDecay(scoreState, relationshipType, at).score;
}

export function refreshRelationshipScore(relationshipId: number, now = new Date()) {
  return changeEntities('scoreDecayService', 'refreshRelationshipScore', 'updated', () =>
    db.transaction((tx) => {
      const current = tx.select()
        .from(relationship)
        .where(eq(relationship.id, relationshipId))
        .get();

      if (!current) {
        throw new Error(`Relationship ${relationshipId} not found.`);
      }

      const next = calculateLinearDecay(
        { score: current.score, lastDecayAt: current.lastDecayAt },
        current.type,
        now,
      );

      if (
        next.score === current.score &&
        next.lastDecayAt.getTime() === current.lastDecayAt.getTime()
      ) {
        return current;
      }

      tx.update(relationship)
        .set({ score: next.score, lastDecayAt: next.lastDecayAt })
        .where(eq(relationship.id, relationshipId))
        .run();

      if (next.pointsLost > 0) {
        tx.insert(actionPerformance).values({
          relationshipId,
          actionId: null,
          actionName: 'Decadimento automatico',
          eventType: 'decay',
          performedAt: now,
          scoreBefore: current.score,
          scoreDelta: -next.pointsLost,
          scoreAfter: next.score,
        }).run();
      }

      return { ...current, score: next.score, lastDecayAt: next.lastDecayAt };
    }),
  );
}

export function refreshAllRelationshipScores(now = new Date()) {
  const relationships = readEntities('scoreDecayService', 'refreshAllRelationshipScores', () =>
    db.select().from(relationship).all(),
  );

  return relationships.map((item) => refreshRelationshipScore(item.id, now));
}
