/**
 * Guided plant diagnosis (Task 1 in the HCI design).
 *
 * The final design chose a guided symptom checklist over free-text search or camera-first
 * diagnosis, and an interviewee distrusted AI photo apps that misdiagnose. So this is a small,
 * transparent rule set: the user ticks what they see, and each condition is scored by how well
 * the ticked symptoms match it. Results carry a confidence level and a severity, and a low
 * confidence result sends the user to refine their answers or ask an expert.
 *
 * General beginner guidance, not yet reviewed by a plant-health expert.
 */

export type SymptomGroup = 'Leaves' | 'Stems and whole plant' | 'Fruit';

export type Symptom = {
  id: string;
  label: string;
  group: SymptomGroup;
};

export const SYMPTOMS: Symptom[] = [
  { id: 'spots-top', label: 'Yellow or brown spots on top of leaves', group: 'Leaves' },
  { id: 'fuzz-under', label: 'Gray or purple fuzz under the leaves', group: 'Leaves' },
  { id: 'white-powder', label: 'White, powdery coating on leaves', group: 'Leaves' },
  { id: 'lower-yellow', label: 'Lower leaves turning yellow', group: 'Leaves' },
  { id: 'holes', label: 'Holes chewed in leaves', group: 'Leaves' },
  { id: 'tiny-bugs', label: 'Tiny bugs on stems or under leaves', group: 'Leaves' },
  { id: 'sticky', label: 'Sticky, shiny residue on leaves', group: 'Leaves' },
  { id: 'curling', label: 'Leaves curling or twisted', group: 'Leaves' },
  { id: 'crispy-edges', label: 'Dry, crispy brown leaf edges', group: 'Leaves' },
  { id: 'wilt-wet', label: 'Drooping even though the soil is wet', group: 'Stems and whole plant' },
  { id: 'wilt-dry', label: 'Drooping and the soil is dry', group: 'Stems and whole plant' },
  { id: 'sudden-wilt', label: 'Whole vine collapses suddenly, even after watering', group: 'Stems and whole plant' },
  { id: 'mushy-stem', label: 'Soft, dark stem at the soil line', group: 'Stems and whole plant' },
  { id: 'leggy', label: 'Tall, thin, pale stems leaning toward light', group: 'Stems and whole plant' },
  { id: 'fruit-bottom', label: 'Dark, sunken patch on the bottom of the fruit', group: 'Fruit' },
];

export type Severity = 'mild' | 'moderate' | 'serious';
export type Confidence = 'high' | 'moderate' | 'low';

export type Condition = {
  id: string;
  name: string;
  /** Plant ids this affects, or 'all'. */
  plants: string[] | 'all';
  symptoms: string[];
  severity: Severity;
  /** One sentence on what is happening and why. */
  cause: string;
  treatment: string[];
  prevention: string[];
};

const CUCURBITS = ['cucumber', 'pumpkin'];
const FRUITING = ['cherry-tomato', 'bell-pepper', 'hot-pepper', 'eggplant'];

export const CONDITIONS: Condition[] = [
  {
    id: 'downy-mildew',
    name: 'Downy mildew',
    plants: [...CUCURBITS, 'basil', 'lettuce', 'spinach', 'broccoli'],
    symptoms: ['spots-top', 'fuzz-under'],
    severity: 'serious',
    cause: 'A fungus-like disease that thrives on wet leaves in humid weather and spreads quickly to nearby plants.',
    treatment: [
      'Remove affected leaves and put them in the trash, not compost',
      'Apply an organic fungicide (copper or neem oil)',
      'Improve air circulation around the plant',
      'Water the soil in the morning, never the leaves',
    ],
    prevention: ['Space plants further apart', 'Water at the base, not on the leaves', 'Check plants weekly for early signs'],
  },
  {
    id: 'powdery-mildew',
    name: 'Powdery mildew',
    plants: [...CUCURBITS, 'mint', 'parsley', 'cherry-tomato', 'eggplant'],
    symptoms: ['white-powder'],
    severity: 'moderate',
    cause: 'A common fungus that grows on leaves when days are warm, nights are cool and air is still.',
    treatment: [
      'Remove the worst-covered leaves',
      'Spray with neem oil or a potassium bicarbonate fungicide',
      'Thin out crowded growth so air can move',
    ],
    prevention: ['Give plants full sun and space', 'Water the soil, not the leaves'],
  },
  {
    id: 'bacterial-wilt',
    name: 'Bacterial wilt',
    plants: CUCURBITS,
    symptoms: ['sudden-wilt'],
    severity: 'serious',
    cause: 'Bacteria spread by cucumber beetles block the vine’s water flow, so it collapses even in wet soil.',
    treatment: [
      'Check: cut a wilted stem and touch the ends together. Sticky threads when you pull apart confirm it',
      'Pull up the infected plant and put it in the trash; it will not recover',
      'Control cucumber beetles on your other plants (light row cover, hand-picking)',
    ],
    prevention: ['Cover young plants with light fabric until they flower', 'Choose wilt-resistant varieties next season'],
  },
  {
    id: 'overwatering',
    name: 'Overwatering (root rot)',
    plants: 'all',
    symptoms: ['wilt-wet', 'lower-yellow', 'mushy-stem'],
    severity: 'moderate',
    cause: 'Soggy soil leaves roots without air, so they rot and can’t take up water, which makes the plant droop.',
    treatment: [
      'Stop watering until the top inch of soil is dry',
      'Make sure the pot has drainage holes and empty any saucer',
      'If the stem is mushy, repot into dry mix and trim brown, soft roots',
    ],
    prevention: ['Check the soil with a finger before every watering', 'Use pots with drainage holes'],
  },
  {
    id: 'underwatering',
    name: 'Underwatering',
    plants: 'all',
    symptoms: ['wilt-dry', 'crispy-edges'],
    severity: 'mild',
    cause: 'The roots can’t find enough water, so leaves droop and their edges dry out.',
    treatment: ['Water slowly and deeply until water drains out the bottom', 'Check the soil every day for the next week'],
    prevention: ['Check the soil daily in hot weather', 'Mulch outdoor beds to hold moisture'],
  },
  {
    id: 'aphids',
    name: 'Aphids',
    plants: 'all',
    symptoms: ['tiny-bugs', 'sticky', 'curling'],
    severity: 'mild',
    cause: 'Tiny sap-sucking insects that cluster on new growth and leave sticky honeydew behind.',
    treatment: [
      'Spray them off with a strong stream of water',
      'For heavy groups, use insecticidal soap, coating the undersides of leaves',
      'Repeat every few days for two weeks',
    ],
    prevention: ['Check under leaves weekly', 'Ladybugs eat aphids, so avoid broad insecticides'],
  },
  {
    id: 'chewing-pests',
    name: 'Chewing pests',
    plants: 'all',
    symptoms: ['holes'],
    severity: 'mild',
    cause: 'Caterpillars, slugs, beetles or rabbits are eating the leaves.',
    treatment: [
      'Look under leaves and at dusk, and pick off what you find',
      'For slugs, set a shallow dish of beer or a board to trap them',
      'If leaves vanish overnight outdoors, rabbits may be the cause; a low fence keeps them out',
    ],
    prevention: ['Cover young plants with light fabric', 'Fence outdoor beds where rabbits are common'],
  },
  {
    id: 'low-nitrogen',
    name: 'Hungry plant (low nitrogen)',
    plants: 'all',
    symptoms: ['lower-yellow'],
    severity: 'mild',
    cause: 'Plants move nutrients from old leaves to new growth when the soil runs low, so the lowest leaves yellow first.',
    treatment: ['Feed with a balanced fertilizer or mix in compost', 'Remove fully yellow leaves'],
    prevention: ['Feed on the schedule in the Maintain tab'],
  },
  {
    id: 'low-light',
    name: 'Not enough light',
    plants: 'all',
    symptoms: ['leggy'],
    severity: 'mild',
    cause: 'The plant stretches toward the light it can find, growing thin, weak stems.',
    treatment: ['Move it to your sunniest spot', 'Indoors, add a grow light for 12–14 hours a day'],
    prevention: ['Check the light needs on the Grow tab before planting'],
  },
  {
    id: 'blossom-end-rot',
    name: 'Blossom end rot',
    plants: FRUITING,
    symptoms: ['fruit-bottom'],
    severity: 'moderate',
    cause: 'Uneven watering stops calcium reaching the fruit, so the bottom tissue dies. It is not a disease and doesn’t spread.',
    treatment: ['Pick and discard affected fruit', 'Water deeply and evenly; don’t let the soil swing from dry to soaked'],
    prevention: ['Mulch around the plant to keep moisture steady', 'Check the soil daily during fruiting'],
  },
];

function appliesTo(condition: Condition, plantId: string) {
  return condition.plants === 'all' || condition.plants.includes(plantId);
}

/** Only the symptoms that could point to something on this plant, to keep the checklist short. */
export function symptomsFor(plantId: string): Symptom[] {
  const relevant = new Set(CONDITIONS.filter((c) => appliesTo(c, plantId)).flatMap((c) => c.symptoms));
  return SYMPTOMS.filter((s) => relevant.has(s.id));
}

export type Match = {
  condition: Condition;
  score: number;
  /** Share of the seen symptoms this condition explains. */
  precision: number;
};

export type Diagnosis = {
  /** Best matches first; empty when nothing fits. */
  matches: Match[];
  confidence: Confidence;
};

/**
 * Scores each condition by how many of its symptoms were seen (coverage) and how many of the
 * seen symptoms it explains (precision). Confidence drops when two conditions score about the same.
 */
export function diagnose(plantId: string, seen: string[]): Diagnosis {
  const seenSet = new Set(seen);
  const matches = CONDITIONS.filter((c) => appliesTo(c, plantId))
    .map((condition) => {
      const hits = condition.symptoms.filter((s) => seenSet.has(s)).length;
      if (hits === 0 || seenSet.size === 0) return null;
      const coverage = hits / condition.symptoms.length;
      const precision = hits / seenSet.size;
      return { condition, score: 0.6 * coverage + 0.4 * precision, precision };
    })
    .filter((m): m is Match => m !== null)
    // On a tie, the condition that explains more of what the user saw comes first.
    .sort((a, b) => b.score - a.score || b.precision - a.precision);

  if (matches.length === 0) return { matches, confidence: 'low' };

  const [top, second] = matches;
  let confidence: Confidence = top.score >= 0.75 ? 'high' : top.score >= 0.5 ? 'moderate' : 'low';
  const closeCall = second !== undefined && top.score - second.score < 0.1 && top.score < 0.9;
  if (closeCall) confidence = confidence === 'high' ? 'moderate' : 'low';

  return { matches, confidence };
}

export const SEVERITY_INFO: Record<Severity, { label: string; advice: string; level: number }> = {
  mild: { label: 'Mild', advice: 'Easy to fix. Act this week.', level: 1 },
  moderate: { label: 'Moderate', advice: 'Act in the next few days before it gets worse.', level: 2 },
  serious: { label: 'Serious', advice: 'Act today. It can spread or kill the plant.', level: 3 },
};

export const CONFIDENCE_INFO: Record<Confidence, string> = {
  high: 'High confidence: your answers match this closely.',
  moderate: 'Moderate confidence: this is the most likely cause.',
  low: "Low confidence: we're not sure from these answers.",
};
