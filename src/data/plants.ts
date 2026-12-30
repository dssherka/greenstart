/**
 * Sample plant data so the screens have something to show.
 * Placeholder values: replace with a reviewed plant database before release.
 */

import type { GardenSize } from './profile';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type SunNeed = 'full' | 'partial' | 'shade';

export type Plant = {
  id: string;
  name: string;
  emoji: string;
  difficulty: Difficulty;
  /** Short label shown in lists. */
  sunlight: string;
  /** Every light level the plant grows well in. */
  sunTolerance: SunNeed[];
  /** The smallest garden it fits in. */
  minSpace: GardenSize;
  daysToHarvest: string;
};

export const SAMPLE_PLANTS: Plant[] = [
  { id: 'cherry-tomato', name: 'Cherry Tomato', emoji: '🍅', difficulty: 'Easy', sunlight: 'Full sun', sunTolerance: ['full'], minSpace: 'small', daysToHarvest: '60–80 days' },
  { id: 'basil', name: 'Basil', emoji: '🌿', difficulty: 'Easy', sunlight: 'Full sun', sunTolerance: ['full', 'partial'], minSpace: 'small', daysToHarvest: '50–75 days' },
  { id: 'carrot', name: 'Carrot', emoji: '🥕', difficulty: 'Easy', sunlight: 'Full to partial sun', sunTolerance: ['full', 'partial'], minSpace: 'small', daysToHarvest: '70–80 days' },
  { id: 'lettuce', name: 'Lettuce', emoji: '🥬', difficulty: 'Easy', sunlight: 'Partial sun', sunTolerance: ['partial', 'shade'], minSpace: 'small', daysToHarvest: '45–55 days' },
  { id: 'spinach', name: 'Spinach', emoji: '🍃', difficulty: 'Easy', sunlight: 'Partial shade', sunTolerance: ['partial', 'shade'], minSpace: 'small', daysToHarvest: '40–50 days' },
  { id: 'mint', name: 'Mint', emoji: '🌱', difficulty: 'Easy', sunlight: 'Partial shade', sunTolerance: ['partial', 'shade'], minSpace: 'small', daysToHarvest: '60–90 days' },
  { id: 'cucumber', name: 'Cucumber', emoji: '🥒', difficulty: 'Medium', sunlight: 'Full sun', sunTolerance: ['full'], minSpace: 'medium', daysToHarvest: '50–70 days' },
  { id: 'bell-pepper', name: 'Bell Pepper', emoji: '🫑', difficulty: 'Medium', sunlight: 'Full sun', sunTolerance: ['full'], minSpace: 'small', daysToHarvest: '60–90 days' },
  { id: 'broccoli', name: 'Broccoli', emoji: '🥦', difficulty: 'Medium', sunlight: 'Full to partial sun', sunTolerance: ['full', 'partial'], minSpace: 'medium', daysToHarvest: '60–90 days' },
  { id: 'pumpkin', name: 'Pumpkin', emoji: '🎃', difficulty: 'Medium', sunlight: 'Full sun', sunTolerance: ['full'], minSpace: 'large', daysToHarvest: '90–120 days' },
];
