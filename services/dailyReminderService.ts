import { eq } from 'drizzle-orm';
import * as Notifications from 'expo-notifications';
import { db, ensureDatabaseReady } from '../persistence/database';
import { action, actionPerformance, appSetting, relationship } from '../persistence/schema';
import { createRelationshipReminderSummary } from '../domain/relationshipReminderSummary';
import type { RelationshipReminderItem } from '../domain/relationshipReminderSummary';
import { calculateScoreAt, refreshAllRelationshipScores } from './scoreDecayService';

const REMINDER_STATE_KEY = 'daily_relationship_reminder';
const REMINDER_KIND = 'daily-relationship-reminder';
const REMINDER_HOUR = 18;
const REMINDER_MINUTE = 0;

type ReminderState = {
  localDate: string;
  status: 'scheduled' | 'sent';
  notificationId: string;
  title: string;
  body: string;
};

function getLocalDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getReminderDate(date: Date) {
  const reminderDate = new Date(date);
  reminderDate.setHours(REMINDER_HOUR, REMINDER_MINUTE, 0, 0);
  return reminderDate;
}

function readReminderState(): ReminderState | null {
  const row = db.select()
    .from(appSetting)
    .where(eq(appSetting.key, REMINDER_STATE_KEY))
    .get();

  if (!row) {
    return null;
  }

  const state: unknown = JSON.parse(row.value);
  if (
    typeof state !== 'object' ||
    state === null ||
    !('localDate' in state) ||
    typeof state.localDate !== 'string' ||
    !('status' in state) ||
    (state.status !== 'scheduled' && state.status !== 'sent') ||
    !('notificationId' in state) ||
    typeof state.notificationId !== 'string' ||
    !('title' in state) ||
    typeof state.title !== 'string' ||
    !('body' in state) ||
    typeof state.body !== 'string'
  ) {
    throw new Error('Stored daily reminder state has an invalid shape.');
  }

  return state as ReminderState;
}

function saveReminderState(state: ReminderState) {
  db.insert(appSetting)
    .values({ key: REMINDER_STATE_KEY, value: JSON.stringify(state) })
    .onConflictDoUpdate({
      target: appSetting.key,
      set: { value: JSON.stringify(state) },
    })
    .run();
}

async function cancelNotificationsForDate(localDate: string) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const matching = scheduled.filter((request) => {
    const data = request.content.data;
    return data?.kind === REMINDER_KIND && data.localDate === localDate;
  });

  await Promise.all(
    matching.map((request) =>
      Notifications.cancelScheduledNotificationAsync(request.identifier),
    ),
  );
}

async function cancelOtherDateReminderNotifications(today: string) {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const otherDates = scheduled.filter((request) => {
    const data = request.content.data;
    return (
      data?.kind === REMINDER_KIND &&
      typeof data.localDate === 'string' &&
      data.localDate !== today
    );
  });

  await Promise.all(
    otherDates.map((request) =>
      Notifications.cancelScheduledNotificationAsync(request.identifier),
    ),
  );
}

function getRelationshipsForReminder(at: Date): RelationshipReminderItem[] {
  const relationships = db.select().from(relationship).all();
  const actions = db.select().from(action).all();
  const performances = db.select().from(actionPerformance).all();
  const completedActionIds = new Set(
    performances
      .filter((performance) => performance.eventType === 'completion' && performance.actionId !== null)
      .map((performance) => performance.actionId),
  );
  const nextDeadlineByRelationship = new Map<number, Date>();

  for (const candidate of actions) {
    if (
      candidate.expirationDate === null ||
      candidate.expirationDate.getTime() < at.getTime() ||
      completedActionIds.has(candidate.id)
    ) {
      continue;
    }

    const currentDeadline = nextDeadlineByRelationship.get(candidate.relationshipId);
    if (!currentDeadline || candidate.expirationDate.getTime() < currentDeadline.getTime()) {
      nextDeadlineByRelationship.set(candidate.relationshipId, candidate.expirationDate);
    }
  }

  return relationships.map((item) => ({
    id: item.id,
    name: item.name,
    score: calculateScoreAt(
      { score: item.score, lastDecayAt: item.lastDecayAt },
      item.type,
      at,
    ),
    nextDeadline: nextDeadlineByRelationship.get(item.id) ?? null,
  }));
}

function composeReminder(scheduledFor: Date) {
  const relationships = getRelationshipsForReminder(scheduledFor);
  const title = 'Promemoria relazioni';

  if (relationships.length === 0) {
    return {
      title,
      body: "È il momento di dedicare attenzione alle tue relazioni. Apri l'app per iniziare.",
    };
  }

  const summary = createRelationshipReminderSummary(relationships);
  return { title, body: summary.body };
}

export async function refreshDailyReminder(now = new Date()) {
  await ensureDatabaseReady();
  refreshAllRelationshipScores(now);

  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) {
    return;
  }

  const localDate = getLocalDateKey(now);
  const targetDate = getReminderDate(now);
  const existingState = readReminderState();
  await cancelOtherDateReminderNotifications(localDate);

  if (existingState?.localDate === localDate) {
    if (existingState.status === 'sent' || now.getTime() >= targetDate.getTime()) {
      return;
    }
  }

  const scheduledFor = now.getTime() < targetDate.getTime() ? targetDate : now;
  const { title, body } = composeReminder(scheduledFor);
  const existingScheduled = existingState?.localDate === localDate &&
    existingState.status === 'scheduled'
    ? await Notifications.getAllScheduledNotificationsAsync()
      .then((scheduled) =>
        scheduled.some((request) => request.identifier === existingState.notificationId),
      )
    : false;

  if (
    existingScheduled &&
    existingState?.title === title &&
    existingState.body === body
  ) {
    return;
  }

  await cancelNotificationsForDate(localDate);

  const identifier = await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: { kind: REMINDER_KIND, localDate },
    },
    trigger: scheduledFor.getTime() > now.getTime()
      ? {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: scheduledFor,
      }
      : null,
  });

  saveReminderState({
    localDate,
    status: scheduledFor.getTime() > now.getTime() ? 'scheduled' : 'sent',
    notificationId: identifier,
    title,
    body,
  });
}
