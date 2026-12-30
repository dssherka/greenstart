import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import {
  parseLocationQuery,
  pickPlace,
  unitFor,
  type Forecast,
  type GeocodeResult,
  type Place,
} from '@/data/weather';

const CACHE_KEY = 'greenstart.weather.v1';
/** Reuse a forecast this fresh instead of fetching again. */
const FRESH_MS = 30 * 60 * 1000;
// Generous, because the free service is sometimes slow; the cached forecast shows meanwhile.
const TIMEOUT_MS = 20_000;

type Cached = { location: string; forecast: Forecast };

export type WeatherState =
  | { status: 'loading' }
  | { status: 'ready'; forecast: Forecast; stale: boolean }
  | { status: 'not-found' }
  | { status: 'error' };

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

async function geocode(location: string): Promise<Place | null> {
  const { name, qualifier } = parseLocationQuery(location);
  const search = async (text: string) => {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(text)}&count=10&language=en&format=json`;
    const data = await fetchJson<{ results?: GeocodeResult[] }>(url);
    return data.results ?? [];
  };
  let results = await search(name);
  if (results.length === 0 && qualifier) results = await search(location);
  return pickPlace(results, qualifier);
}

type ForecastResponse = {
  current: { temperature_2m: number; weather_code: number };
  daily: {
    time: string[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    weather_code: number[];
  };
};

async function fetchForecast(place: Place): Promise<Forecast> {
  const unit = unitFor(place.countryCode);
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}` +
    '&current=temperature_2m,weather_code' +
    '&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code' +
    `&temperature_unit=${unit === 'F' ? 'fahrenheit' : 'celsius'}&timezone=auto&forecast_days=7`;
  const data = await fetchJson<ForecastResponse>(url);
  const d = data.daily;
  return {
    place,
    unit,
    current: { temp: data.current.temperature_2m, code: data.current.weather_code },
    days: d.time.map((date, i) => ({
      date,
      min: d.temperature_2m_min[i],
      max: d.temperature_2m_max[i],
      rainChance: d.precipitation_probability_max[i] ?? 0,
      code: d.weather_code[i],
    })),
    fetchedAt: new Date().toISOString(),
  };
}

async function readCache(location: string): Promise<Forecast | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    const cached = raw ? (JSON.parse(raw) as Cached) : null;
    return cached && cached.location === location && Array.isArray(cached.forecast?.days) ? cached.forecast : null;
  } catch {
    return null;
  }
}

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
      const cached = await readCache(location);
      const fresh = cached && Date.now() - new Date(cached.fetchedAt).getTime() < FRESH_MS;
      if (cached && !cancelled) setState({ status: 'ready', forecast: cached, stale: !fresh });
      if (fresh && attempt === 0) return;
      if (!cached && !cancelled) setState({ status: 'loading' });

      try {
        // The place for this location was looked up before, so skip straight to the forecast.
        const place = cached?.place ?? (await geocode(location));
        if (!place) {
          if (!cancelled) setState({ status: 'not-found' });
          return;
        }
        const forecast = await fetchForecast(place);
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({ location, forecast } satisfies Cached));
        if (!cancelled) setState({ status: 'ready', forecast, stale: false });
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
