/** Web stand-in: browsers have no background tasks or notifications, so there is nothing to refresh. */

export type RefreshOutcome = 'updated' | 'skipped' | 'failed';
export type RefreshVia = 'system' | 'direct';
export type LastRefresh = { at: string; outcome: RefreshOutcome; scheduled: number; via?: RefreshVia };

export const WEATHER_REFRESH_TASK = 'greenstart-weather-refresh';

export async function runWeatherRefresh(_via: RefreshVia = 'system'): Promise<RefreshOutcome> {
  return 'skipped';
}

export async function setWeatherRefreshEnabled(_on: boolean): Promise<void> {}

export async function readLastRefresh(): Promise<LastRefresh | null> {
  return null;
}

export async function triggerRefreshForTesting(): Promise<void> {}
