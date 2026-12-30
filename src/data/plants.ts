/**
 * Sample plant data so the screens have something to show.
 * Placeholder values: replace with a reviewed plant database before release.
 */

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export type Plant = {
  id: string;
  name: string;
  emoji: string;
  difficulty: Difficulty;
  sunlight: string;
  daysToHarvest: string;
};

export const SAMPLE_PLANTS: Plant[] = [
  { id: 'cherry-tomato', name: 'Cherry Tomato', emoji: '🍅', difficulty: 'Easy', sunlight: 'Full sun', daysToHarvest: '60–80 days' },
  { id: 'basil', name: 'Basil', emoji: '🌿', difficulty: 'Easy', sunlight: 'Full sun', daysToHarvest: '50–75 days' },
  { id: 'cucumber', name: 'Cucumber', emoji: '🥒', difficulty: 'Medium', sunlight: 'Full sun', daysToHarvest: '50–70 days' },
  { id: 'lettuce', name: 'Lettuce', emoji: '🥬', difficulty: 'Easy', sunlight: 'Partial sun', daysToHarvest: '45–55 days' },
  { id: 'bell-pepper', name: 'Bell Pepper', emoji: '🫑', difficulty: 'Medium', sunlight: 'Full sun', daysToHarvest: '60–90 days' },
];
