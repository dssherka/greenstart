import { SAMPLE_PLANTS, type Difficulty, type Plant, type SunNeed } from './plants';
import type { Experience, GardenSize, Profile, Sunlight } from './profile';

const SIZE_RANK: Record<GardenSize, number> = { small: 0, medium: 1, large: 2 };

const ALLOWED_DIFFICULTY: Record<Experience, Difficulty[]> = {
  beginner: ['Easy'],
  some: ['Easy', 'Medium'],
  expert: ['Easy', 'Medium', 'Hard'],
};

// "Not sure" counts as partial sun: plants that handle partial sun cope with most spots.
function sunNeedFor(sunlight: Sunlight): SunNeed {
  return sunlight === 'unsure' ? 'partial' : sunlight;
}

/**
 * Plants that fit the user's light, space and experience, easiest first.
 * This only filters the sample data; climate and season come later.
 */
export function recommendPlants(profile: Profile, plants: Plant[] = SAMPLE_PLANTS): Plant[] {
  const sun = sunNeedFor(profile.sunlight);
  const allowed = ALLOWED_DIFFICULTY[profile.experience];

  return plants
    .filter(
      (plant) =>
        plant.sunTolerance.includes(sun) &&
        SIZE_RANK[plant.minSpace] <= SIZE_RANK[profile.gardenSize] &&
        allowed.includes(plant.difficulty),
    )
    .sort((a, b) => allowed.indexOf(a.difficulty) - allowed.indexOf(b.difficulty));
}
