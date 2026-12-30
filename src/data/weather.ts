/**
 * Weather for the Home screen, from Open-Meteo (free, no API key).
 *
 * An interviewee's top request was a heads-up before weather hurts the garden: "rather than just
 * waking up one day and it's 100 degrees outside, and I'm finding out that all my plants are
 * starting to wilt." Another named unpredictable weather as gardening's biggest frustration.
 * So the forecast drives plain-language alerts that name the user's own plants.
 */

import type { Plant } from './plants';

export type TempUnit = 'F' | 'C';

export type Place = {
  name: string;
  region?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
};

export type DayForecast = {
  /** Local date, YYYY-MM-DD. */
  date: string;
  min: number;
  max: number;
  /** Highest chance of rain during the day, 0–100. */
  rainChance: number;
  code: number;
};

export type Forecast = {
  place: Place;
  unit: TempUnit;
  current: { temp: number; code: number };
  days: DayForecast[];
  /** When this was fetched, ISO date-time. */
  fetchedAt: string;
};

// ---- Weather codes (WMO, as used by Open-Meteo) ----

export type WeatherIcon = 'sunny' | 'partly-sunny' | 'cloudy' | 'cloud' | 'rainy' | 'snow' | 'thunderstorm';

export function weatherInfo(code: number): { label: string; icon: WeatherIcon } {
  if (code === 0) return { label: 'Clear', icon: 'sunny' };
  if (code <= 2) return { label: 'Partly cloudy', icon: 'partly-sunny' };
  if (code === 3) return { label: 'Cloudy', icon: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Fog', icon: 'cloud' };
  if (code >= 51 && code <= 57) return { label: 'Drizzle', icon: 'rainy' };
  if (code >= 61 && code <= 67) return { label: 'Rain', icon: 'rainy' };
  if (code >= 71 && code <= 77) return { label: 'Snow', icon: 'snow' };
  if (code >= 80 && code <= 82) return { label: 'Showers', icon: 'rainy' };
  if (code === 85 || code === 86) return { label: 'Snow showers', icon: 'snow' };
  if (code >= 95) return { label: 'Thunderstorms', icon: 'thunderstorm' };
  return { label: 'Mixed', icon: 'partly-sunny' };
}

// ---- Turning the onboarding location into a place ----

const US_STATES: Record<string, string> = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado',
  CT: 'Connecticut', DE: 'Delaware', DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia',
  HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa', KS: 'Kansas', KY: 'Kentucky',
  LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire',
  NJ: 'New Jersey', NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota',
  OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon', PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina',
  SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah', VT: 'Vermont', VA: 'Virginia',
  WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};

/** "Boston, MA" → search "Boston", prefer results in Massachusetts. "02115" → search the ZIP. */
export function parseLocationQuery(text: string): { name: string; qualifier?: string } {
  // Only the first part after the name matters: "San Jose, CA, USA" → qualifier "CA".
  const [name, qualifier] = text.split(',').map((part) => part.trim());
  return qualifier ? { name, qualifier } : { name };
}

export type GeocodeResult = {
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country_code?: string;
  country?: string;
};

/** Picks the result that matches the state or country the user typed, else the top result. */
export function pickPlace(results: GeocodeResult[], qualifier?: string): Place | null {
  if (results.length === 0) return null;
  let chosen = results[0];
  if (qualifier) {
    const q = qualifier.toLowerCase();
    const stateName = US_STATES[qualifier.toUpperCase()]?.toLowerCase();
    const match = results.find(
      (r) =>
        r.admin1?.toLowerCase() === q ||
        (stateName !== undefined && r.admin1?.toLowerCase() === stateName) ||
        r.country_code?.toLowerCase() === q ||
        r.country?.toLowerCase() === q,
    );
    if (match) chosen = match;
  }
  return {
    name: chosen.name,
    region: chosen.admin1,
    countryCode: chosen.country_code,
    latitude: chosen.latitude,
    longitude: chosen.longitude,
  };
}

/** Fahrenheit for the US (and a few others that use it), Celsius elsewhere. */
export function unitFor(countryCode?: string): TempUnit {
  return countryCode && ['US', 'LR', 'MM', 'BS', 'BZ', 'KY', 'PW'].includes(countryCode) ? 'F' : 'C';
}

// ---- Garden alerts ----

export type AlertKind = 'frost' | 'heat' | 'rain';

export type WeatherAlert = {
  kind: AlertKind;
  title: string;
  body: string;
  /** The forecast day it is about (YYYY-MM-DD). */
  date: string;
  /** Title worded for delivery on that day ("tonight", "today"), for phone notifications. */
  notifyTitle: string;
};

const FROST_AT: Record<TempUnit, number> = { F: 36, C: 2 };
const HEAT_AT: Record<TempUnit, number> = { F: 90, C: 32 };
const RAIN_CHANCE_AT = 70;
/** How many days ahead to warn about. */
const LOOKAHEAD = 3;

/** "today", "tomorrow", or a weekday like "Friday" for day i of the forecast. */
export function dayName(days: DayForecast[], index: number): string {
  if (index === 0) return 'today';
  if (index === 1) return 'tomorrow';
  const [y, m, d] = days[index].date.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'long' });
}

function nightName(days: DayForecast[], index: number): string {
  if (index === 0) return 'tonight';
  if (index === 1) return 'tomorrow night';
  return `${dayName(days, index)} night`;
}

function listNames(plants: Plant[]): string {
  const names = plants.map((p) => p.name);
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Frost, heat and rain warnings for the next few days, naming the user's own plants.
 * Indoor gardeners get none: their plants are inside.
 */
export function buildAlerts(
  days: DayForecast[],
  unit: TempUnit,
  gardenPlants: Plant[],
  growsIndoors: boolean,
): WeatherAlert[] {
  if (growsIndoors) return [];
  const soon = days.slice(0, LOOKAHEAD);
  const alerts: WeatherAlert[] = [];

  const frostDay = soon.findIndex((d) => d.min <= FROST_AT[unit]);
  if (frostDay !== -1) {
    const low = Math.round(soon[frostDay].min);
    const protect = gardenPlants.filter((p) => p.frostTender);
    alerts.push({
      kind: 'frost',
      date: soon[frostDay].date,
      notifyTitle: `Frost possible tonight (low ${low}°${unit})`,
      title: `Frost possible ${nightName(soon, frostDay)} (low ${low}°${unit})`,
      body:
        protect.length > 0
          ? `Cover your ${listNames(protect)} with a sheet or bring pots inside. Frost damages ${protect.length === 1 ? 'it' : 'them'}.`
          : gardenPlants.length > 0
            ? 'Your plants handle light frost, but cover any new seedlings.'
            : `Wait to plant frost-tender crops like tomatoes and basil until nights stay above ${unit === 'F' ? '50°F' : '10°C'}.`,
    });
  }

  const heatDay = soon.findIndex((d) => d.max >= HEAT_AT[unit]);
  if (heatDay !== -1) {
    alerts.push({
      kind: 'heat',
      date: soon[heatDay].date,
      notifyTitle: `Heat today (high ${Math.round(soon[heatDay].max)}°${unit})`,
      title: `Heat ${dayName(soon, heatDay)} (high ${Math.round(soon[heatDay].max)}°${unit})`,
      body:
        gardenPlants.length > 0
          ? `Check the soil around your ${listNames(gardenPlants)} morning and evening, water deeply at the base, and shade young plants.`
          : 'Check soil morning and evening, water deeply at the base, and shade young plants.',
    });
  }

  const rainDay = soon.slice(0, 2).findIndex((d) => d.rainChance >= RAIN_CHANCE_AT);
  if (rainDay !== -1) {
    alerts.push({
      kind: 'rain',
      date: soon[rainDay].date,
      notifyTitle: `Rain likely today (${soon[rainDay].rainChance}%)`,
      title: `${capitalize(dayName(soon, rainDay))}: rain likely (${soon[rainDay].rainChance}%)`,
      body: 'Skip watering outdoor plants, then check the soil afterward. Overwatering drowns roots.',
    });
  }

  return alerts;
}

// ---- When to notify ----

/** Frost warnings arrive in the afternoon, in time to cover plants; heat and rain at breakfast. */
const NOTIFY_HOUR: Record<AlertKind, number> = { frost: 16, heat: 7, rain: 7 };

export type ScheduledAlert = { alert: WeatherAlert; at: Date };

/**
 * When to deliver each alert as a phone notification: on the alert's day at NOTIFY_HOUR, local time.
 * Times already past are dropped; the user just saw those alerts on Home.
 */
export function notificationTimes(alerts: WeatherAlert[], now: Date = new Date()): ScheduledAlert[] {
  return alerts
    .map((alert) => {
      const [y, m, d] = alert.date.split('-').map(Number);
      return { alert, at: new Date(y, m - 1, d, NOTIFY_HOUR[alert.kind], 0, 0) };
    })
    .filter(({ at }) => at.getTime() > now.getTime() + 60_000);
}
