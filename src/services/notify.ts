import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { STORAGE_KEYS } from '@/data/storage-keys';
import { notificationTimes, type AlertKind, type WeatherAlert } from '@/data/weather';

/**
 * Scheduling weather alerts as local notifications. Plain functions (no React), shared by the
 * Home screen and the background refresh task. Native only: the web build never imports this.
 */

const CHANNEL_ID = 'weather-alerts';
const SOURCE = 'greenstart-weather';

const ICON: Record<AlertKind, string> = { frost: '❄️', heat: '🔥', rain: '☔' };

// Show alerts even while the app is open.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  // Android needs a channel before it shows the permission prompt.
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Weather alerts',
    description: 'Frost, heat and rain warnings for your garden',
    importance: AndroidImportance.HIGH,
  });
}

/** Whether the user turned weather notifications on (and still allows them in Settings). */
export async function notificationsWanted(): Promise<boolean> {
  return (await AsyncStorage.getItem(STORAGE_KEYS.notify)) === 'on';
}

export async function setNotificationsWanted(on: boolean) {
  await AsyncStorage.setItem(STORAGE_KEYS.notify, on ? 'on' : 'off');
}

export async function permissionGranted(): Promise<boolean> {
  return (await Notifications.getPermissionsAsync()).granted;
}

export async function cancelWeatherNotifications() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.content.data?.source === SOURCE)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

/** Replaces any scheduled weather notifications with these alerts; returns how many were scheduled. */
export async function scheduleWeatherNotifications(alerts: WeatherAlert[]): Promise<number> {
  await cancelWeatherNotifications();
  const upcoming = notificationTimes(alerts);
  for (const { alert, at } of upcoming) {
    await Notifications.scheduleNotificationAsync({
      identifier: `${SOURCE}-${alert.kind}-${alert.date}`,
      content: {
        title: `${ICON[alert.kind]} ${alert.notifyTitle}`,
        body: alert.body,
        data: { source: SOURCE, kind: alert.kind, date: alert.date },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
      },
    });
  }
  return upcoming.length;
}

/** Development only: a sample alert in 10 seconds, to check notifications on a real phone. */
export async function sendTestNotification() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: '❄️ Test: frost possible tonight',
      body: 'This is what a GreenStart weather alert looks like.',
      data: { source: 'greenstart-test' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10,
      ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
    },
  });
}

export async function requestPermission(): Promise<boolean> {
  await ensureChannel();
  let { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  if (!granted && canAskAgain) ({ granted } = await Notifications.requestPermissionsAsync());
  return granted;
}
