// Powered by OnSpace.AI
// Real push notification reminders using expo-notifications.
// Schedules a local notification 15 minutes before each upcoming match.

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Match } from './types';

// Configure how notifications appear when app is foregrounded
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

interface ScheduledReminder {
  matchId: string;
  title: string;
  fireAt: number;
  notifId?: string;
}

let enabled = false;
const scheduled: ScheduledReminder[] = [];

async function requestPermissions(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

async function cancelAllScheduled() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // ignore
  }
}

export const notificationService = {
  isEnabled() {
    return enabled;
  },

  async setEnabled(value: boolean) {
    enabled = value;
    if (!value) {
      scheduled.length = 0;
      await cancelAllScheduled();
    }
  },

  async scheduleReminders(matches: Match[]): Promise<ScheduledReminder[]> {
    scheduled.length = 0;
    await cancelAllScheduled();

    if (!enabled) return [];

    const hasPermission = await requestPermissions();
    if (!hasPermission) return [];

    const now = Date.now();
    const upcoming = matches.filter((m) => m.status === 'upcoming');

    for (const m of upcoming) {
      const kickoffMs = new Date(m.startTime).getTime();
      const fireAt = kickoffMs - 15 * 60 * 1000; // 15 min before

      // Only schedule future notifications
      if (fireAt <= now) continue;

      const reminder: ScheduledReminder = {
        matchId: m.id,
        title: `🚨 ${m.league || 'Big match'}: ${m.title} starts in 15 mins! Stream it in HD now!`,
        fireAt,
      };

      try {
        if (Platform.OS !== 'web') {
          const notifId = await Notifications.scheduleNotificationAsync({
            content: {
              title: '⚽ Stream Center',
              body: `${m.title} kicks off in 15 minutes! Watch live in HD now!`,
              data: { matchId: m.id },
              sound: true,
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: new Date(fireAt),
            },
          });
          reminder.notifId = notifId;
        }
      } catch {
        // Fall back gracefully — store reminder without a system notification ID
      }

      scheduled.push(reminder);
    }

    return scheduled;
  },

  getScheduled() {
    return scheduled;
  },

  async requestPermissions() {
    return requestPermissions();
  },
};
