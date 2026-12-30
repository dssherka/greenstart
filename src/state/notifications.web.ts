import type { WeatherAlert } from '@/data/weather';

/**
 * Web stand-in for notifications.ts: browsers get no weather notifications, so the web build
 * never loads expo-notifications (which only logs warnings there). Same API, always "unsupported".
 */

export type NotifyStatus = 'unsupported' | 'loading' | 'off' | 'on' | 'blocked';

export const notificationsSupported = false;

const noop = async () => {};

export function useWeatherNotifications(_alerts: WeatherAlert[] | null) {
  return {
    status: 'unsupported' as NotifyStatus,
    scheduledCount: 0,
    turnOn: noop,
    turnOff: noop,
    sendTest: noop,
  };
}
