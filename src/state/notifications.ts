import { useCallback, useEffect, useState } from 'react';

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
   * Development only: asks the phone to run the background refresh now. If the system can't
   * (e.g. a simulator), runs the same refresh steps directly so the logic can still be checked.
   */
  const runRefreshNow = useCallback(async () => {
    try {
      await triggerRefreshForTesting();
    } catch {
      await runWeatherRefresh();
    }
    // The system runs the task shortly after the trigger; read the result once it has had time.
    setTimeout(() => {
      readLastRefresh()
        .then(setLastRefresh)
        .catch(() => {});
    }, 4000);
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
