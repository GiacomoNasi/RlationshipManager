export type RelationshipReminderItem = {
  id: number;
  name: string;
  score: number;
  nextDeadline: Date | null;
};

export const MAX_RELATIONSHIPS_IN_NOTIFICATION = 4;

function compareRelationships(
  first: RelationshipReminderItem,
  second: RelationshipReminderItem,
  ascendingScore: boolean,
) {
  const scoreDifference = ascendingScore
    ? first.score - second.score
    : second.score - first.score;
  if (scoreDifference !== 0) {
    return scoreDifference;
  }

  if (first.nextDeadline && second.nextDeadline) {
    const deadlineDifference = first.nextDeadline.getTime() - second.nextDeadline.getTime();
    if (deadlineDifference !== 0) {
      return deadlineDifference;
    }
  } else if (first.nextDeadline) {
    return -1;
  } else if (second.nextDeadline) {
    return 1;
  }

  return first.name.localeCompare(second.name, 'it') || first.id - second.id;
}

export function createRelationshipReminderSummary(
  relationships: RelationshipReminderItem[],
) {
  const ascendingScore = relationships.length > MAX_RELATIONSHIPS_IN_NOTIFICATION;
  const ordered = [...relationships].sort((first, second) =>
    compareRelationships(first, second, ascendingScore),
  );
  const visible = ascendingScore
    ? ordered.slice(0, MAX_RELATIONSHIPS_IN_NOTIFICATION)
    : ordered;
  const omittedCount = relationships.length - visible.length;
  const entries = visible.map((item) => `${item.name} (${item.score}/100)`);
  const omittedText = omittedCount === 1
    ? "E un'altra relazione"
    : `E altre ${omittedCount} relazioni`;

  return {
    visible,
    omittedCount,
    body: omittedCount > 0
      ? `${entries.join(' · ')} · ${omittedText}`
      : entries.join(' · '),
  };
}
