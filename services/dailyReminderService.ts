import * as Notifications from 'expo-notifications';
import { SchedulableTriggerInputTypes } from 'expo-notifications';
const REMINDER_KIND = 'daily-relationship-reminder';
const REMINDER_HOUR = 18;
const REMINDER_MINUTE = 0;
const REMINDER_TITLE = 'Relationship reminder';
const REMINDER_BODY = 'Someone on your mind? Open the app and show that you care.';

export async function scheduleDailyReminder() {
  const permission = await Notifications.getPermissionsAsync();
  if (!permission.granted) {
    const requestedPermission = await Notifications.requestPermissionsAsync();
    if (!requestedPermission.granted) {
      console.info('[DailyReminder] Notification permission was not granted.');
      return;
    }
  }

  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  const reminders = scheduled.filter(
    (request) => request.content.data?.kind === REMINDER_KIND,
  );
  const existingReminder = reminders.find(
    (request) => {
      const trigger = request.trigger;
      return (
        trigger !== null &&
        typeof trigger === 'object' &&
        'type' in trigger &&
        trigger.type === SchedulableTriggerInputTypes.DAILY &&
        request.content.title === REMINDER_TITLE &&
        request.content.body === REMINDER_BODY
      );
    },
  );

  await Promise.all(
    reminders
      .filter((request) => request.identifier !== existingReminder?.identifier)
      .map((request) =>
        Notifications.cancelScheduledNotificationAsync(request.identifier),
      ),
  );

  if (existingReminder) {
    return;
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title: REMINDER_TITLE,
      body: REMINDER_BODY,
      data: { kind: REMINDER_KIND },
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DAILY,
      hour: REMINDER_HOUR,
      minute: REMINDER_MINUTE,
    },
  });
}
