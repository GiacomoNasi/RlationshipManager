import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { refreshDailyReminder } from './dailyReminderService';

const DAILY_REMINDER_TASK = 'daily-relationship-reminder';
const DAILY_INTERVAL_MINUTES = 24 * 60;

TaskManager.defineTask(DAILY_REMINDER_TASK, async () => {
  try {
    await refreshDailyReminder();
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch (error) {
    console.error('[DailyReminderTask] Execution failed.', error);
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

async function ensureDailyTaskRegistered() {
  const status = await BackgroundTask.getStatusAsync();
  if (status === BackgroundTask.BackgroundTaskStatus.Restricted) {
    console.warn('[DailyReminder] Background tasks are unavailable on this device.');
    return;
  }

  const registered = await TaskManager.isTaskRegisteredAsync(DAILY_REMINDER_TASK);
  if (!registered) {
    await BackgroundTask.registerTaskAsync(DAILY_REMINDER_TASK, {
      minimumInterval: DAILY_INTERVAL_MINUTES,
    });
  }
}

export async function initializeDailyReminder() {
  const existingPermission = await Notifications.getPermissionsAsync();
  const permission = existingPermission.granted
    ? existingPermission
    : await Notifications.requestPermissionsAsync();

  if (!permission.granted) {
    console.info('[DailyReminder] Notification permission was not granted.');
  }

  await ensureDailyTaskRegistered();
  await refreshDailyReminder();
}

export async function activateDailyReminder() {
  await ensureDailyTaskRegistered();
  await refreshDailyReminder();
}
