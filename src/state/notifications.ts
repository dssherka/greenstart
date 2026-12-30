import * as Device from 'expo-device';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { WeatherAlert } from '@/data/weather';
import {
  cancelWeatherNotifications,
  notificationsWanted,
  permissionGranted,
  requestPermission,
  scheduleWeatherNotifications,
  sendTestNotification,
  setNotificationsWanted,
} from '@/services/notify';
import {
  readLastRefresh,
  runWeatherRefresh,
  setWeatherRefreshEnabled,
  triggerRefreshForTesting,
  type LastRefresh,
} from '@/tasks/weather-refresh';

/**
 * Weather alerts as phone notifications, so a frost or heat warning arrives even when the app is
 * closed (an interviewee's top request).
 *
 * Local notifications scheduled on the phone, not server push. They are rescheduled each time Home
 * loads a forecast, and by a background refresh every few hours, so they keep coming even if the
 * app isn't opened. Both work in Expo Go and need no server.
 */

export const notificationsSupported = true;

export type NotifyStatus = 'unsupported' | 'loading' | 'off' | 'on' | 'blocked';

/**
 * Opt-in weather notifications. Permission is asked only when the user taps "Turn on", next to
 * the alerts it is for, rather than on first launch.
 */
export function useWeatherNotifications(alerts: WeatherAlert[] | null) {
  const [status, setStatus] = useState<NotifyStatus>('loading');
  const [scheduledCount, setScheduledCount] = useState(0);
  const [lastRefresh, setLastRefresh] = useState<LastRefresh | null>(null);

  // Restore the saved choice, notice if permission was revoked in Settings since, and make sure
  // the background refresh is registered for users who have notifications on.
  useEffect(() => {
    (async () => {
      setLastRefresh(await readLastRefresh());
      if (!(await notificationsWanted())) return setStatus('off');
      const granted = await permissionGranted();
      setStatus(granted ? 'on' : 'blocked');
      await setWeatherRefreshEnabled(granted);
    })().catch(() => setStatus('off'));
  }, []);

  // The background task may have run while the app was away; show its latest result on return.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active')
        readLastRefresh()
          .then(setLastRefresh)
          .catch(() => {});
    });
    return () => sub.remove();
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
    const granted = await requestPermission();
    await setNotificationsWanted(true);
    await setWeatherRefreshEnabled(granted);
    setStatus(granted ? 'on' : 'blocked');
  }, []);

  const turnOff = useCallback(async () => {
    await setNotificationsWanted(false);
    await setWeatherRefreshEnabled(false);
    await cancelWeatherNotifications();
    setScheduledCount(0);
    setStatus('off');
  }, []);

  /**
   * Development only. On a real phone, asks iOS/Android to run the actual background task (iOS
   * sends the app to the background to do it; reopen the app to see the result). Simulators can't
   * run background tasks (Apple's limit) and the request shuts the app down there, so on a
   * simulator the same refresh steps run directly instead.
   */
  const runRefreshNow = useCallback(async () => {
    if (Device.isDevice) {
      try {
        await triggerRefreshForTesting();
        return;
      } catch {
        // No background scheduler available; run the steps directly below.
      }
    }
    await runWeatherRefresh('direct');
    setLastRefresh(await readLastRefresh());
  }, []);

  return {
    status,
    scheduledCount,
    lastRefresh,
    turnOn,
    turnOff,
    sendTest: sendTestNotification,
    runRefreshNow,
  };
}
