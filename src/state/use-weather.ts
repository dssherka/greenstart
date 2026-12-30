import { useCallback, useEffect, useState } from 'react';

import type { Forecast } from '@/data/weather';
import { readCachedForecast, refreshForecast } from '@/services/weather-api';

/** Reuse a forecast this fresh instead of fetching again. */
const FRESH_MS = 30 * 60 * 1000;

export type WeatherState =
  | { status: 'loading' }
  | { status: 'ready'; forecast: Forecast; stale: boolean }
  | { status: 'not-found' }
  | { status: 'error' };

/**
 * Live weather for the user's saved location. Shows a cached forecast right away (and keeps it
 * if the network fails), and fetches a new one when the cache is older than 30 minutes.
 */
export function useWeather(location: string | undefined) {
  const [state, setState] = useState<WeatherState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    if (!location) return;
    let cancelled = false;

    (async () => {
      const cached = await readCachedForecast(location);
      const fresh = cached && Date.now() - new Date(cached.fetchedAt).getTime() < FRESH_MS;
      if (cached && !cancelled) setState({ status: 'ready', forecast: cached, stale: !fresh });
      if (fresh && attempt === 0) return;
      if (!cached && !cancelled) setState({ status: 'loading' });

      try {
        const forecast = await refreshForecast(location, cached);
        if (cancelled) return;
        setState(forecast ? { status: 'ready', forecast, stale: false } : { status: 'not-found' });
      } catch {
        // Keep showing the last forecast if there is one; otherwise report the error.
        if (!cancelled && !cached) setState({ status: 'error' });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [location, attempt]);

  return { state, retry };
}
