/**
 * Care guides shown on each plant page.
 *
 * Shaped by the user research:
 * - Every instruction carries a short "why" (interviewee: teaching why matters more than what).
 * - Watering says to check the soil instead of following a fixed schedule; overwatering was
 *   an interviewee's biggest early mistake.
 * - "How to start" says whether to start seeds indoors or sow outside, and when to move plants out.
 * - Supports and pests are called out (cucumbers climbing bamboo stakes, rabbits eating leaves).
 *
 * General beginner guidance, not yet reviewed by a gardening expert. Timings are relative to the
 * last spring frost until the app looks up frost dates for the user's location.
 */

export type CareStep = {
  text: string;
  why?: string;
};

export type PlantCare = {
  soil: CareStep;
  temperature: string;
  start: CareStep;
  /** When a plant started indoors can go outside. Missing for plants sown straight outside. */
  moveOutside?: string;
  spacing: string;
  water: CareStep;
  feed: CareStep;
  support?: CareStep;
  pests: CareStep;
  tip?: CareStep;
};

const CHECK_SOIL = 'Push a finger into the soil: water when the top inch feels dry, not on a fixed schedule.';
const DEEP_ROOTS =
  'Soaking the soil less often grows deep, strong roots. Soggy soil drowns roots, which is the most common beginner mistake.';

export const PLANT_CARE: Record<string, PlantCare> = {
  'cherry-tomato': {
    soil: { text: 'Loamy, well-draining soil with compost mixed in', why: 'Tomatoes are hungry plants, and compost feeds them while letting water drain.' },
    temperature: '65–85°F',
    start: { text: 'Start seeds indoors 6–8 weeks before your last frost', why: 'Tomatoes need a long warm season, so a head start indoors means fruit sooner.' },
    moveOutside: 'When nights stay above 50°F',
    spacing: '18–24 inches apart',
    water: { text: `${CHECK_SOIL} Water the soil, not the leaves.`, why: `${DEEP_ROOTS} Wet leaves spread disease.` },
    feed: { text: 'Feed every 2–3 weeks once flowers appear', why: 'Flowers turn into fruit, which takes extra nutrients.' },
    support: { text: 'Put a cage or stake in at planting time', why: 'Plants get top-heavy with fruit and snap without support.' },
    pests: { text: 'Look under leaves for big green hornworms and pick them off by hand' },
  },
  basil: {
    soil: { text: 'Rich, well-draining soil or potting mix' },
    temperature: '70–90°F (cold damages it)',
    start: { text: 'Sow seeds indoors 6 weeks before your last frost, or outside once it is warm', why: 'Basil blackens and dies in cold weather.' },
    moveOutside: 'When nights stay above 50°F',
    spacing: '10–12 inches apart',
    water: { text: CHECK_SOIL, why: DEEP_ROOTS },
    feed: { text: 'A light feed once a month is plenty' },
    pests: { text: 'Spray aphids off the leaves with a strong stream of water' },
    tip: { text: 'Pinch off flower buds as soon as they appear', why: 'Once basil flowers, it stops making new leaves and the flavor turns bitter.' },
  },
  'hot-pepper': {
    soil: { text: 'Well-draining soil with some compost' },
    temperature: '70–90°F',
    start: { text: 'Start seeds indoors 8–10 weeks before your last frost', why: 'Peppers grow slowly and need warm soil to sprout.' },
    moveOutside: 'When nights stay above 55°F',
    spacing: '12–18 inches apart',
    water: { text: CHECK_SOIL, why: DEEP_ROOTS },
    feed: { text: 'Feed lightly once flowers appear', why: 'Too much fertilizer early gives lots of leaves and few peppers.' },
    support: { text: 'Tie the stem to a small stake when it is loaded with peppers' },
    pests: { text: 'Spray aphids off with water; check under leaves weekly' },
    tip: { text: 'Wear gloves when picking and cutting hot peppers', why: 'The oils burn skin and eyes.' },
  },
  chives: {
    soil: { text: 'Any well-draining soil' },
    temperature: '60–75°F (survives winter outside)',
    start: { text: 'Buy a small plant, or sow seeds indoors', why: 'Chive seeds are slow to sprout, so a starter plant gives you a harvest sooner.' },
    moveOutside: 'Any time after your last frost',
    spacing: 'Clumps 6–8 inches apart',
    water: { text: CHECK_SOIL, why: DEEP_ROOTS },
    feed: { text: 'Rarely needed; compost once a year is enough' },
    pests: { text: 'Pests rarely bother chives; their onion smell keeps many away' },
    tip: { text: 'Cut leaves 2 inches above the soil and they grow back', why: 'Chives regrow from the base and come back every year.' },
  },
  carrot: {
    soil: { text: 'Loose, sandy soil with no rocks, dug 12 inches deep', why: 'Carrots grow down; heavy or rocky soil gives short, twisted roots and a small harvest.' },
    temperature: '60–70°F (likes cool weather)',
    start: { text: 'Sow seeds straight into the ground 2–3 weeks before your last frost', why: 'Carrots do not survive being moved; transplanting splits the root.' },
    spacing: 'Thin seedlings to 2–3 inches apart',
    water: { text: 'Keep the soil evenly moist, especially while seeds sprout (1–3 weeks)', why: 'Tiny carrot seeds dry out and fail if the top of the soil crusts over.' },
    feed: { text: 'Skip high-nitrogen fertilizer', why: 'Too much nitrogen grows leafy tops and thin roots.' },
    pests: { text: 'Cover rows with light fabric if carrot flies are common near you' },
    tip: { text: 'Pull one carrot to check its size before harvesting the rest', why: 'Roots grow underground, so you can not see when they are ready.' },
  },
  parsley: {
    soil: { text: 'Rich, moist, well-draining soil' },
    temperature: '60–75°F',
    start: { text: 'Soak seeds in water overnight, then sow indoors or outside', why: 'Soaking softens the tough seed coat; parsley can take 2–4 weeks to sprout.' },
    moveOutside: 'After your last frost',
    spacing: '8–10 inches apart',
    water: { text: CHECK_SOIL, why: DEEP_ROOTS },
    feed: { text: 'A light feed once a month' },
    pests: { text: 'Green-and-black caterpillars may appear; move them to another plant if you can' },
    tip: { text: 'Cut the outer stems first', why: 'New growth comes from the center, so the plant keeps producing.' },
  },
  lettuce: {
    soil: { text: 'Loose, rich soil that holds some moisture' },
    temperature: '45–75°F (likes cool weather)',
    start: { text: 'Sow seeds outside in early spring, or indoors any time of year', why: 'Hot weather makes lettuce bolt: it shoots up a flower stalk and turns bitter.' },
    moveOutside: '2–4 weeks before your last frost',
    spacing: '6–12 inches apart',
    water: { text: 'Keep the soil evenly moist; check it every day or two', why: 'Lettuce has shallow roots that dry out quickly.' },
    feed: { text: 'Mix compost in before planting; that is usually enough' },
    pests: { text: 'Check for slugs in the evening and remove them by hand' },
    tip: { text: 'Pick the outer leaves and the plant keeps growing', why: 'The center keeps making new leaves for weeks.' },
  },
  spinach: {
    soil: { text: 'Rich, well-draining soil with compost' },
    temperature: '40–75°F (likes cool weather)',
    start: { text: 'Sow seeds straight outside in early spring or late summer', why: 'Spinach bolts and turns bitter in summer heat.' },
    spacing: '3–6 inches apart',
    water: { text: 'Keep the soil evenly moist', why: 'Dry soil makes spinach bolt sooner.' },
    feed: { text: 'Mix compost in before planting' },
    pests: { text: 'Remove leaves with pale, winding trails (leaf miners)' },
    tip: { text: 'Harvest before hot weather arrives' },
  },
  mint: {
    soil: { text: 'Moist potting mix or garden soil' },
    temperature: '55–75°F (survives winter outside)',
    start: { text: 'Buy a small plant or root a cutting in water', why: 'Mint from seed is slow and often does not taste like the parent plant.' },
    moveOutside: 'Any time after your last frost',
    spacing: 'One plant per pot',
    water: { text: 'Keep the soil lightly moist; check it every couple of days', why: 'Mint likes steady moisture, and soil in a pot dries out faster than garden soil.' },
    feed: { text: 'Rarely needed' },
    pests: { text: 'Pests rarely bother mint; spray off aphids with water' },
    tip: { text: 'Always grow mint in its own pot', why: 'Its roots spread fast and take over a whole bed. It grows like a weed.' },
  },
  cucumber: {
    soil: { text: 'Rich, well-draining soil with plenty of compost' },
    temperature: '65–90°F',
    start: { text: 'Sow seeds outside after your last frost, or indoors 3–4 weeks early in paper pots', why: 'Cucumber roots dislike being disturbed; paper pots go straight into the ground.' },
    moveOutside: 'When nights stay above 55°F',
    spacing: '12 inches apart on a trellis',
    water: { text: `${CHECK_SOIL} In hot weather that may be daily. Water the soil, not the leaves.`, why: 'Uneven watering makes bitter cucumbers, and wet leaves invite downy mildew.' },
    feed: { text: 'Feed every 3–4 weeks once vines start running' },
    support: { text: 'Grow the vines up a trellis or bamboo stakes', why: 'Cucumbers climb. Off the ground they get more air and sun and fewer diseases.' },
    pests: { text: 'Watch for striped cucumber beetles, and for yellow spots with gray fuzz underneath (downy mildew)' },
  },
  'bell-pepper': {
    soil: { text: 'Well-draining soil with compost' },
    temperature: '70–85°F',
    start: { text: 'Start seeds indoors 8–10 weeks before your last frost', why: 'Peppers grow slowly and need warm soil to sprout.' },
    moveOutside: 'When nights stay above 55°F',
    spacing: '18 inches apart',
    water: { text: CHECK_SOIL, why: 'Even moisture prevents dark, rotten spots on the bottom of the peppers.' },
    feed: { text: 'Feed lightly once flowers appear' },
    support: { text: 'Stake plants once peppers start forming' },
    pests: { text: 'Spray aphids off with water; check under leaves weekly' },
    tip: { text: 'Leave green peppers on the plant longer to turn red or yellow', why: 'Colored peppers are just riper and sweeter.' },
  },
  eggplant: {
    soil: { text: 'Rich, well-draining soil with compost' },
    temperature: '70–90°F',
    start: { text: 'Start seeds indoors 8–10 weeks before your last frost', why: 'Eggplant needs a long, hot season.' },
    moveOutside: 'When nights stay above 60°F',
    spacing: '18–24 inches apart',
    water: { text: CHECK_SOIL, why: DEEP_ROOTS },
    feed: { text: 'Feed every 3–4 weeks once flowers appear' },
    support: { text: 'Stake plants so heavy fruit does not bend them over' },
    pests: { text: 'Tiny holes in leaves mean flea beetles; cover young plants with light fabric' },
    tip: { text: 'Harvest while the skin is still glossy', why: 'Dull skin means the fruit is overripe, seedy and bitter.' },
  },
  broccoli: {
    soil: { text: 'Rich soil with lots of compost' },
    temperature: '60–70°F (likes cool weather)',
    start: { text: 'Start seeds indoors 6–8 weeks before your last frost', why: 'Broccoli needs to head up before summer heat.' },
    moveOutside: '2 weeks before your last frost (handles light frost)',
    spacing: '18 inches apart',
    water: { text: CHECK_SOIL, why: DEEP_ROOTS },
    feed: { text: 'Feed every 3 weeks', why: 'Broccoli is a heavy feeder and needs nitrogen to grow big leaves and heads.' },
    pests: { text: 'Green caterpillars (cabbage worms) chew holes; cover plants with light fabric' },
    tip: { text: 'Cut the main head while the buds are tight, and side shoots keep coming' },
  },
  pumpkin: {
    soil: { text: 'Very rich soil; dig in lots of compost' },
    temperature: '65–90°F',
    start: { text: 'Sow seeds outside once the soil is warm, 1–2 weeks after your last frost', why: 'Pumpkin seeds rot in cold soil.' },
    spacing: 'Vines spread 10+ feet; allow 6 feet between plants',
    water: { text: 'Water deeply once or twice a week at the base', why: 'Big leaves lose a lot of water, but wet leaves get powdery mildew.' },
    feed: { text: 'Feed every 2–3 weeks', why: 'Pumpkins are one of the hungriest garden plants.' },
    pests: { text: 'Check leaf undersides for squash bugs and their bronze eggs; white powder on leaves is mildew' },
    tip: { text: 'Plant by early summer for a fall harvest' },
  },
};

/** Shown on the Grow tab when the user grows indoors and the plant suits it. */
export const INDOOR_NOTE: CareStep = {
  text: 'Use a sunny south- or west-facing window, or a grow light for 12–14 hours a day',
  why: 'Indoor light is much weaker than outdoors, so plants need the brightest spot you have.',
};
