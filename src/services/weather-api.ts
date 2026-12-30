import AsyncStorage from '@react-native-async-storage/async-storage';

import { STORAGE_KEYS } from '@/data/storage-keys';
import {
  parseLocationQuery,
  pickPlace,
  unitFor,
  type Forecast,
  type GeocodeResult,
  type Place,
} from '@/data/weather';

/**
 * Open-Meteo calls and the saved forecast. Plain functions (no React), so the Home screen and the
 * background refresh task share them.
 */

// Generous, because the free service is sometimes slow; the cached forecast shows meanwhile.
const TIMEOUT_MS = 20_000;

type Cached = { location: string; forecast: Forecast };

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
    current: {
      temp: data.current.temperature_2m,
      code: data.current.weather_code,
    },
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

/** The saved forecast for this location, or null if there is none (or it was for another place). */
export async function readCachedForecast(location: string): Promise<Forecast | null> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.weather);
    const cached = raw ? (JSON.parse(raw) as Cached) : null;
    return cached && cached.location === location && Array.isArray(cached.forecast?.days)
      ? cached.forecast
      : null;
  } catch {
    return null;
  }
}

/**
 * Fetches a new forecast and saves it. Returns null when the location can't be found; throws on
 * network errors. Reuses the saved place so only the forecast request is needed.
 */
export async function refreshForecast(location: string, cached: Forecast | null): Promise<Forecast | null> {
  const place = cached?.place ?? (await geocode(location));
  if (!place) return null;
  const forecast = await fetchForecast(place);
  await AsyncStorage.setItem(STORAGE_KEYS.weather, JSON.stringify({ location, forecast } satisfies Cached));
  return forecast;
}
