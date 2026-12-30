import { SAMPLE_PLANTS, type Difficulty, type Plant, type SunNeed } from './plants';
import type { Experience, OutdoorSize, Profile, Sunlight } from './profile';

const SIZE_RANK: Record<OutdoorSize, number> = { small: 0, medium: 1, large: 2 };
const SIZE_LABEL: Record<OutdoorSize, string> = {
  small: 'a few pots',
  medium: 'a yard or raised bed',
  large: 'a big backyard',
};

const ALLOWED_DIFFICULTY: Record<Experience, Difficulty[]> = {
  beginner: ['Easy'],
  some: ['Easy', 'Medium'],
  expert: ['Easy', 'Medium', 'Hard'],
};

const SUN_LEVEL: Record<SunNeed, number> = { shade: 0, partial: 1, full: 2 };

// "Not sure" counts as partial sun: plants that handle partial sun cope with most spots.
function sunNeedFor(sunlight: Sunlight): SunNeed {
  return sunlight === 'unsure' ? 'partial' : sunlight;
}

export type Fit = {
  fits: boolean;
  /** Why the plant doesn't fit, in plain words. Empty when it fits. */
  reasons: string[];
};

/**
 * "Will it grow here?" — checks one plant against the user's garden.
 * The interviewees wanted to know if a plant would work before spending time and money on it.
 */
export function checkFit(profile: Profile, plant: Plant): Fit {
  const reasons: string[] = [];

  const sun = sunNeedFor(profile.sunlight);
  if (!plant.sunTolerance.includes(sun)) {
    // Say which way the light is off, relative to the user's spot.
    const wantsBrighter = plant.sunTolerance.every((need) => SUN_LEVEL[need] > SUN_LEVEL[sun]);
    reasons.push(wantsBrighter ? 'Needs more sun' : 'Prefers more shade');
  }

  if (profile.gardenSize === 'indoor') {
    if (!plant.indoor) reasons.push('Grows best outdoors');
  } else if (SIZE_RANK[plant.minSpace] > SIZE_RANK[profile.gardenSize]) {
    reasons.push(`Needs ${SIZE_LABEL[plant.minSpace]}`);
  }

  if (!ALLOWED_DIFFICULTY[profile.experience].includes(plant.difficulty)) {
    reasons.push('Better after some experience');
  }

  return { fits: reasons.length === 0, reasons };
}

/**
 * Plants that fit the user's light, space and experience, easiest first.
 * This only filters the sample data; climate and season come later.
 */
export function recommendPlants(profile: Profile, plants: Plant[] = SAMPLE_PLANTS): Plant[] {
  const allowed = ALLOWED_DIFFICULTY[profile.experience];
  return plants
    .filter((plant) => checkFit(profile, plant).fits)
    .sort((a, b) => allowed.indexOf(a.difficulty) - allowed.indexOf(b.difficulty));
}
