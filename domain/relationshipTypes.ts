export enum RelationshipType {
  Acquaintance = 'acquaintance',
  Friend = 'friend',
  Family = 'family',
  Lover = 'lover',
}

export const RELATIONSHIP_TYPES = Object.values(RelationshipType);

export const DECAY_POINTS_PER_DAY: Record<RelationshipType, number> = {
  [RelationshipType.Acquaintance]: 1,
  [RelationshipType.Friend]: 2,
  [RelationshipType.Family]: 4,
  [RelationshipType.Lover]: 6,
};

export function isRelationshipType(value: string): value is RelationshipType {
  return RELATIONSHIP_TYPES.some((type) => type === value);
}
