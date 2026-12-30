import type { WeatherAlert } from '@/data/weather';
import type { LastRefresh } from '@/tasks/weather-refresh';

/**
 * Web stand-in for notifications.ts: browsers get no weather notifications or background refresh,
 * so the web build never loads expo-notifications. Same API, always "unsupported".
 */

export type NotifyStatus = 'unsupported' | 'loading' | 'off' | 'on' | 'blocked';

export const notificationsSupported = false;

const noop = async () => {};

export function useWeatherNotifications(_alerts: WeatherAlert[] | null) {
  return {
    status: 'unsupported' as NotifyStatus,
    scheduledCount: 0,
    lastRefresh: null as LastRefresh | null,
    turnOn: noop,
    turnOff: noop,
    sendTest: noop,
    runRefreshNow: noop,
  };
}
