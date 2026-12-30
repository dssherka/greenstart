/**
 * My Garden: the plants a user is growing and how each one is doing.
 * Added after the heuristic evaluation rated "no Garden screen" a major issue: users added
 * plants but could not see the result anywhere.
 */

import type { Option } from './profile';

export type Health = 'thriving' | 'okay' | 'struggling';

export type StatusLog = {
  id: string;
  /** ISO date-time the status was logged. */
  at: string;
  health: Health;
  note?: string;
};

export type GardenPlant = {
  /** The plant's id in the plant list; a garden holds each plant once. */
  plantId: string;
  /** ISO date-time it was added. */
  addedAt: string;
  /** Newest first. */
  logs: StatusLog[];
};

export const HEALTH_OPTIONS: Option<Health>[] = [
  { value: 'thriving', emoji: '🌟', label: 'Thriving', detail: 'Growing well and looks healthy' },
  { value: 'okay', emoji: '🙂', label: 'Okay', detail: 'Growing, nothing unusual' },
  { value: 'struggling', emoji: '😟', label: 'Struggling', detail: 'Wilting, spots, or not growing' },
];

export function healthOption(health: Health): Option<Health> {
  return HEALTH_OPTIONS.find((o) => o.value === health) ?? HEALTH_OPTIONS[1];
}

const HEALTH_VALUES = HEALTH_OPTIONS.map((o) => o.value);

function isStatusLog(value: unknown): value is StatusLog {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.at === 'string' &&
    HEALTH_VALUES.includes(v.health as Health) &&
    (v.note === undefined || typeof v.note === 'string')
  );
}

/** Keeps only well-formed garden entries, e.g. after reading storage written by an older version. */
export function parseGarden(value: unknown): GardenPlant[] {
  if (!Array.isArray(value)) return [];
  return value.filter((entry): entry is GardenPlant => {
    if (typeof entry !== 'object' || entry === null) return false;
    const e = entry as Record<string, unknown>;
    return (
      typeof e.plantId === 'string' &&
      typeof e.addedAt === 'string' &&
      Array.isArray(e.logs) &&
      e.logs.every(isStatusLog)
    );
  });
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Today", "Yesterday", "3 days ago", or a date like "Dec 28". */
export function formatWhen(iso: string, now: Date = new Date()): string {
  const then = new Date(iso);
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(then)) / DAY_MS);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return then.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/** "Added today", "Added 3 days ago", "Added on Dec 28". */
export function addedPhrase(iso: string, now: Date = new Date()): string {
  const when = formatWhen(iso, now);
  return /^(Today|Yesterday)$|ago$/.test(when) ? `Added ${when.toLowerCase()}` : `Added on ${when}`;
}

/** Full timestamp for a log entry, e.g. "Dec 30, 2:15 PM". Canvas-style confirmations show when. */
export function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Whole days since the plant's last log (or since it was added, if never logged). */
export function daysSinceLastLog(entry: GardenPlant, now: Date = new Date()): number {
  const last = entry.logs[0]?.at ?? entry.addedAt;
  return Math.floor((now.getTime() - new Date(last).getTime()) / DAY_MS);
}
