import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

import { notificationTimes, type AlertKind, type WeatherAlert } from '@/data/weather';

/**
 * Weather alerts as phone notifications, so a frost or heat warning arrives even when the app
 * is closed (an interviewee's top request).
 *
 * These are local notifications scheduled on the phone, not server push: each time Home loads a
 * forecast, the next few days' alerts are (re)scheduled. They work in Expo Go and need no server.
 */

const ENABLED_KEY = 'greenstart.notify.v1';
const CHANNEL_ID = 'weather-alerts';
const SOURCE = 'greenstart-weather';

export const notificationsSupported = Platform.OS === 'ios' || Platform.OS === 'android';

const ICON: Record<AlertKind, string> = { frost: '❄️', heat: '🔥', rain: '☔' };

if (notificationsSupported) {
  // Show alerts even while the app is open.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  // Android needs a channel before it shows the permission prompt.
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: 'Weather alerts',
    description: 'Frost, heat and rain warnings for your garden',
    importance: AndroidImportance.HIGH,
  });
}

async function cancelWeatherNotifications() {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.content.data?.source === SOURCE)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

/** Replaces any scheduled weather notifications with these alerts; returns how many were scheduled. */
async function scheduleWeatherNotifications(alerts: WeatherAlert[]): Promise<number> {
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

export type NotifyStatus = 'unsupported' | 'loading' | 'off' | 'on' | 'blocked';

/**
 * Opt-in weather notifications. Permission is asked only when the user taps "Turn on", next to
 * the alerts it is for, rather than on first launch.
 */
export function useWeatherNotifications(alerts: WeatherAlert[] | null) {
  const [status, setStatus] = useState<NotifyStatus>(notificationsSupported ? 'loading' : 'unsupported');
  const [scheduledCount, setScheduledCount] = useState(0);

  // Restore the saved choice, and notice if permission was revoked in Settings since.
  useEffect(() => {
    if (!notificationsSupported) return;
    (async () => {
      const wanted = (await AsyncStorage.getItem(ENABLED_KEY)) === 'on';
      if (!wanted) return setStatus('off');
      const { granted } = await Notifications.getPermissionsAsync();
      setStatus(granted ? 'on' : 'blocked');
    })().catch(() => setStatus('off'));
  }, []);

  // Reschedule whenever the alerts change. The key keeps unrelated re-renders from rescheduling.
  const alertsKey = alerts ? alerts.map((a) => `${a.kind}:${a.date}:${a.title}:${a.body}`).join('|') : null;
  useEffect(() => {
    if (status !== 'on' || alerts === null) return;
    scheduleWeatherNotifications(alerts)
      .then(setScheduledCount)
      .catch(() => setScheduledCount(0));
    // alerts is represented by alertsKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, alertsKey]);

  const turnOn = useCallback(async () => {
    if (!notificationsSupported) return;
    await ensureChannel();
    let { granted, canAskAgain } = await Notifications.getPermissionsAsync();
    if (!granted && canAskAgain) ({ granted, canAskAgain } = await Notifications.requestPermissionsAsync());
    await AsyncStorage.setItem(ENABLED_KEY, 'on');
    setStatus(granted ? 'on' : 'blocked');
  }, []);

  const turnOff = useCallback(async () => {
    if (!notificationsSupported) return;
    await AsyncStorage.setItem(ENABLED_KEY, 'off');
    await cancelWeatherNotifications();
    setScheduledCount(0);
    setStatus('off');
  }, []);

  /** Development only: a sample alert in 10 seconds, to check notifications on a real phone. */
  const sendTest = useCallback(async () => {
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
  }, []);

  return { status, scheduledCount, turnOn, turnOff, sendTest };
}
