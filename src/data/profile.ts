/**
 * The answers collected during onboarding (Task 1 in the HCI design):
 * location → sunlight → garden size → experience.
 */

export type Sunlight = 'full' | 'partial' | 'shade' | 'unsure';
export type GardenSize = 'small' | 'medium' | 'large';
export type Experience = 'beginner' | 'some' | 'expert';

export type Profile = {
  location: string;
  sunlight: Sunlight;
  gardenSize: GardenSize;
  experience: Experience;
};

export type Option<T extends string> = {
  value: T;
  emoji: string;
  label: string;
  detail: string;
};

export const SUNLIGHT_OPTIONS: Option<Sunlight>[] = [
  { value: 'full', emoji: '☀️', label: 'Full sun', detail: '6+ hours of direct sun a day' },
  { value: 'partial', emoji: '⛅', label: 'Partial sun', detail: '3–6 hours a day' },
  { value: 'shade', emoji: '☁️', label: 'Shade', detail: 'Under 3 hours a day' },
  { value: 'unsure', emoji: '🤔', label: 'Not sure', detail: "We'll suggest plants that handle both" },
];

export const GARDEN_SIZE_OPTIONS: Option<GardenSize>[] = [
  { value: 'small', emoji: '🪴', label: 'Small', detail: 'Balcony, patio or a few pots' },
  { value: 'medium', emoji: '🌿', label: 'Medium', detail: 'A small yard or raised bed' },
  { value: 'large', emoji: '🌳', label: 'Large', detail: 'A big backyard' },
];

export const EXPERIENCE_OPTIONS: Option<Experience>[] = [
  { value: 'beginner', emoji: '🌱', label: 'Beginner', detail: "I've never grown anything" },
  { value: 'some', emoji: '🌿', label: 'Some experience', detail: "I've grown a few plants" },
  { value: 'expert', emoji: '🌳', label: 'Expert gardener', detail: 'I know my way around a garden' },
];

const SUNLIGHT_VALUES = SUNLIGHT_OPTIONS.map((o) => o.value);
const SIZE_VALUES = GARDEN_SIZE_OPTIONS.map((o) => o.value);
const EXPERIENCE_VALUES = EXPERIENCE_OPTIONS.map((o) => o.value);

/** Checks that every answer is present and valid, e.g. before saving or after reading storage. */
export function isCompleteProfile(value: unknown): value is Profile {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return (
    typeof p.location === 'string' &&
    p.location.trim().length > 0 &&
    SUNLIGHT_VALUES.includes(p.sunlight as Sunlight) &&
    SIZE_VALUES.includes(p.gardenSize as GardenSize) &&
    EXPERIENCE_VALUES.includes(p.experience as Experience)
  );
}
