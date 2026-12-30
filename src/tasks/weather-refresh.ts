import AsyncStorage from '@react-native-async-storage/async-storage';
import * as BackgroundTask from 'expo-background-task';
import * as TaskManager from 'expo-task-manager';

import { parseGarden } from '@/data/garden';
import { SAMPLE_PLANTS } from '@/data/plants';
import { isCompleteProfile } from '@/data/profile';
import { STORAGE_KEYS } from '@/data/storage-keys';
import { buildAlerts } from '@/data/weather';
import {
  cancelWeatherNotifications,
  notificationsWanted,
  permissionGranted,
  scheduleWeatherNotifications,
} from '@/services/notify';
import { readCachedForecast, refreshForecast } from '@/services/weather-api';

/**
 * Background refresh: fetches a new forecast and reschedules weather notifications without the app
 * being opened, so alerts keep coming even if the user doesn't open GreenStart for days.
 *
 * The phone decides when this runs (iOS often overnight or while charging); the interval below is
 * only a minimum. It runs only for users who turned weather notifications on.
 */

export const WEATHER_REFRESH_TASK = 'greenstart-weather-refresh';
const MIN_INTERVAL_MINUTES = 6 * 60;

export type RefreshOutcome = 'updated' | 'skipped' | 'failed';
/** 'system' = the phone ran the background task; 'direct' = the same steps run from the app (testing). */
export type RefreshVia = 'system' | 'direct';
export type LastRefresh = {
  at: string;
  outcome: RefreshOutcome;
  scheduled: number;
  via?: RefreshVia;
};

async function readJson(key: string): Promise<unknown> {
  const raw = await AsyncStorage.getItem(key);
  return raw ? JSON.parse(raw) : null;
}

async function record(via: RefreshVia, outcome: RefreshOutcome, scheduled = 0) {
  const entry: LastRefresh = {
    at: new Date().toISOString(),
    outcome,
    scheduled,
    via,
  };
  await AsyncStorage.setItem(STORAGE_KEYS.lastBackgroundRefresh, JSON.stringify(entry));
}

/** One refresh: the same steps the Home screen takes, using the saved setup and garden. */
export async function runWeatherRefresh(via: RefreshVia = 'system'): Promise<RefreshOutcome> {
  try {
    if (!(await notificationsWanted()) || !(await permissionGranted())) {
      await record(via, 'skipped');
      return 'skipped';
    }
    const profile = await readJson(STORAGE_KEYS.profile);
    if (!isCompleteProfile(profile)) {
      await record(via, 'skipped');
      return 'skipped';
    }
    // Indoor gardeners get no weather alerts.
    if (profile.gardenSize === 'indoor') {
      await cancelWeatherNotifications();
      await record(via, 'skipped');
      return 'skipped';
    }

    const cached = await readCachedForecast(profile.location);
    const forecast = await refreshForecast(profile.location, cached);
    if (!forecast) {
      await record(via, 'skipped');
      return 'skipped';
    }

    const garden = parseGarden(await readJson(STORAGE_KEYS.garden));
    const gardenPlants = SAMPLE_PLANTS.filter((p) => garden.some((e) => e.plantId === p.id));
    const alerts = buildAlerts(forecast.days, forecast.unit, gardenPlants, false);
    const scheduled = await scheduleWeatherNotifications(alerts);
    await record(via, 'updated', scheduled);
    return 'updated';
  } catch {
    // Most likely no network; the notifications already scheduled stay in place.
    await record(via, 'failed').catch(() => {});
    return 'failed';
  }
}

// Must be defined at module scope so the OS can run it while the app is closed.
TaskManager.defineTask(WEATHER_REFRESH_TASK, async () => {
  const outcome = await runWeatherRefresh('system');
  return outcome === 'failed'
    ? BackgroundTask.BackgroundTaskResult.Failed
    : BackgroundTask.BackgroundTaskResult.Success;
});

/** Registers (or removes) the background refresh. Safe to call repeatedly. */
export async function setWeatherRefreshEnabled(on: boolean): Promise<void> {
  try {
    const registered = await TaskManager.isTaskRegisteredAsync(WEATHER_REFRESH_TASK);
    if (on && !registered) {
      const status = await BackgroundTask.getStatusAsync();
      if (status === BackgroundTask.BackgroundTaskStatus.Available) {
        await BackgroundTask.registerTaskAsync(WEATHER_REFRESH_TASK, {
          minimumInterval: MIN_INTERVAL_MINUTES,
        });
      }
    } else if (!on && registered) {
      await BackgroundTask.unregisterTaskAsync(WEATHER_REFRESH_TASK);
    }
  } catch {
    // Background refresh is a bonus; opening the app still reschedules alerts.
  }
}

export async function readLastRefresh(): Promise<LastRefresh | null> {
  try {
    return (await readJson(STORAGE_KEYS.lastBackgroundRefresh)) as LastRefresh | null;
  } catch {
    return null;
  }
}

/** Development only: asks the system to run background tasks now, instead of waiting hours. */
export async function triggerRefreshForTesting(): Promise<void> {
  await BackgroundTask.triggerTaskWorkerForTestingAsync();
}
