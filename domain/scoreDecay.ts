import { DECAY_POINTS_PER_DAY, isRelationshipType } from './relationshipTypes';

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

export type ScoreState = {
  score: number;
  lastDecayAt: Date;
};

export type DecayResult = ScoreState & {
  pointsLost: number;
};

export function calculateLinearDecay(
  scoreState: ScoreState,
  relationshipType: string,
  now: Date,
): DecayResult {
  if (!isRelationshipType(relationshipType)) {
    throw new Error(`Unsupported relationship type: ${relationshipType}`);
  }

  const rate = DECAY_POINTS_PER_DAY[relationshipType];

  if (scoreState.score <= 0) {
    return {
      score: 0,
      lastDecayAt: now.getTime() > scoreState.lastDecayAt.getTime()
        ? now
        : scoreState.lastDecayAt,
      pointsLost: 0,
    };
  }

  if (now.getTime() <= scoreState.lastDecayAt.getTime()) {
    return {
      score: scoreState.score,
      lastDecayAt: scoreState.lastDecayAt,
      pointsLost: 0,
    };
  }

  const elapsedMs = now.getTime() - scoreState.lastDecayAt.getTime();
  const elapsedPointLoss = (elapsedMs * rate) / DAY_IN_MILLISECONDS;
  const wholePointsLost = Math.floor(elapsedPointLoss + Number.EPSILON);
  const pointsLost = Math.min(scoreState.score, wholePointsLost);
  const score = Math.max(0, scoreState.score - pointsLost);

  if (score === 0) {
    return { score, lastDecayAt: now, pointsLost };
  }

  const consumedMs = (pointsLost * DAY_IN_MILLISECONDS) / rate;

  return {
    score,
    lastDecayAt: new Date(scoreState.lastDecayAt.getTime() + consumedMs),
    pointsLost,
  };
}
