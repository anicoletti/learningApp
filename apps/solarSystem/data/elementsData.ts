export type ElementFamily =
  | 'nonmetal'
  | 'noble-gas'
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'metalloid'
  | 'halogen'
  | 'transition-metal'
  | 'post-transition';

export interface FamilyMeta {
  id: ElementFamily;
  label: string;
  color: string;
  icon: string;
  summary: string;
}

export const ELEMENT_FAMILIES: Record<ElementFamily, FamilyMeta> = {
  nonmetal: {
    id: 'nonmetal',
    label: 'Nonmetal',
    color: '#34D399',
    icon: '🌿',
    summary: 'Essential building blocks of air, water, and living things.',
  },
  'noble-gas': {
    id: 'noble-gas',
    label: 'Noble Gas',
    color: '#A78BFA',
    icon: '✨',
    summary: 'Calm, glow-friendly gases with full outer electron shells.',
  },
  'alkali-metal': {
    id: 'alkali-metal',
    label: 'Alkali Metal',
    color: '#F87171',
    icon: '🔥',
    summary: 'Soft, shiny metals that react eagerly with water and air.',
  },
  'alkaline-earth': {
    id: 'alkaline-earth',
    label: 'Alkaline Earth',
    color: '#FB923C',
    icon: '🦴',
    summary: 'Reactive metals found in bones, shells, and fireworks.',
  },
  metalloid: {
    id: 'metalloid',
    label: 'Metalloid',
    color: '#2DD4BF',
    icon: '💻',
    summary: 'In-between elements used to build computer chips and glass.',
  },
  halogen: {
    id: 'halogen',
    label: 'Halogen',
    color: '#FBBF24',
    icon: '🧂',
    summary: 'Super-reactive salt makers that pair up with metals.',
  },
  'transition-metal': {
    id: 'transition-metal',
    label: 'Transition Metal',
    color: '#60A5FA',
    icon: '🛡️',
    summary: 'Tough, shiny conductors like iron, copper, silver, and gold.',
  },
  'post-transition': {
    id: 'post-transition',
    label: 'Post-Transition',
    color: '#94A3B8',
    icon: '🥫',
    summary: 'Lightweight everyday metals like aluminum and tin.',
  },
};

export interface ElementData {
  atomicNumber: number;
  symbol: string;
  name: string;
  family: ElementFamily;
  group: number;
  period: number;
  protons: number;
  neutrons: number;
  electrons: number;
  state: 'Gas' | 'Liquid' | 'Solid';
  everydayUse: string;
  funFact: string;
}

export const ELEMENTS: ElementData[] = [
  { atomicNumber: 1, symbol: 'H', name: 'Hydrogen', family: 'nonmetal', group: 1, period: 1, protons: 1, neutrons: 0, electrons: 1, state: 'Gas', everydayUse: 'Fueling stars and making water (H2O).', funFact: 'The lightest and most abundant element in the universe!' },
  { atomicNumber: 2, symbol: 'He', name: 'Helium', family: 'noble-gas', group: 18, period: 1, protons: 2, neutrons: 2, electrons: 2, state: 'Gas', everydayUse: 'Floating party balloons and blimps.', funFact: 'First spotted in sunlight before being found on Earth!' },
  { atomicNumber: 3, symbol: 'Li', name: 'Lithium', family: 'alkali-metal', group: 1, period: 2, protons: 3, neutrons: 4, electrons: 3, state: 'Solid', everydayUse: 'Rechargeable tablet and phone batteries.', funFact: 'So light that it can float right on top of water!' },
  { atomicNumber: 4, symbol: 'Be', name: 'Beryllium', family: 'alkaline-earth', group: 2, period: 2, protons: 4, neutrons: 5, electrons: 4, state: 'Solid', everydayUse: 'Space telescope mirrors and emerald gems.', funFact: 'Used on the James Webb Space Telescope gold mirrors!' },
  { atomicNumber: 5, symbol: 'B', name: 'Boron', family: 'metalloid', group: 13, period: 2, protons: 5, neutrons: 6, electrons: 5, state: 'Solid', everydayUse: 'Heat-proof lab glass and sports gear.', funFact: 'Gives green sparks in colorful fireworks!' },
  { atomicNumber: 6, symbol: 'C', name: 'Carbon', family: 'nonmetal', group: 14, period: 2, protons: 6, neutrons: 6, electrons: 6, state: 'Solid', everydayUse: 'Pencils, diamonds, and every living cell.', funFact: 'Pencil graphite and sparkling diamonds are both pure carbon!' },
  { atomicNumber: 7, symbol: 'N', name: 'Nitrogen', family: 'nonmetal', group: 15, period: 2, protons: 7, neutrons: 7, electrons: 7, state: 'Gas', everydayUse: 'Makes up 78% of the air you breathe.', funFact: 'Liquid nitrogen is cold enough to freeze ice cream in seconds!' },
  { atomicNumber: 8, symbol: 'O', name: 'Oxygen', family: 'nonmetal', group: 16, period: 2, protons: 8, neutrons: 8, electrons: 8, state: 'Gas', everydayUse: 'Breathing and keeping campfires glowing.', funFact: 'Makes up about 21% of Earths air and 65% of your body mass.' },
  { atomicNumber: 9, symbol: 'F', name: 'Fluorine', family: 'halogen', group: 17, period: 2, protons: 9, neutrons: 10, electrons: 9, state: 'Gas', everydayUse: 'Fluoride in toothpaste keeps teeth strong.', funFact: 'The most chemically reactive element on the periodic table!' },
  { atomicNumber: 10, symbol: 'Ne', name: 'Neon', family: 'noble-gas', group: 18, period: 2, protons: 10, neutrons: 10, electrons: 10, state: 'Gas', everydayUse: 'Glowing orange-red open signs at night.', funFact: 'Its name comes from the Greek word for "new"!' },
  { atomicNumber: 11, symbol: 'Na', name: 'Sodium', family: 'alkali-metal', group: 1, period: 3, protons: 11, neutrons: 12, electrons: 11, state: 'Solid', everydayUse: 'Pairs with chlorine to make table salt (NaCl).', funFact: 'Pure sodium is soft enough to slice with a butter knife!' },
  { atomicNumber: 12, symbol: 'Mg', name: 'Magnesium', family: 'alkaline-earth', group: 2, period: 3, protons: 12, neutrons: 12, electrons: 12, state: 'Solid', everydayUse: 'Light bike frames and chlorophyll in leaves.', funFact: 'Burns with a dazzling bright white flame!' },
  { atomicNumber: 13, symbol: 'Al', name: 'Aluminum', family: 'post-transition', group: 13, period: 3, protons: 13, neutrons: 14, electrons: 13, state: 'Solid', everydayUse: 'Soda cans, kitchen foil, and airplane wings.', funFact: 'The most abundant metal in Earths crust!' },
  { atomicNumber: 14, symbol: 'Si', name: 'Silicon', family: 'metalloid', group: 14, period: 3, protons: 14, neutrons: 14, electrons: 14, state: 'Solid', everydayUse: 'Computer microchips, solar panels, and sand.', funFact: 'Beach sand is mostly made of silicon and oxygen!' },
  { atomicNumber: 15, symbol: 'P', name: 'Phosphorus', family: 'nonmetal', group: 15, period: 3, protons: 15, neutrons: 16, electrons: 15, state: 'Solid', everydayUse: 'Match tips, DNA, and strong healthy bones.', funFact: 'Its name means "light-bearer" because it can glow faintly!' },
  { atomicNumber: 16, symbol: 'S', name: 'Sulfur', family: 'nonmetal', group: 16, period: 3, protons: 16, neutrons: 16, electrons: 16, state: 'Solid', everydayUse: 'Volcanic minerals, rubber tires, and medicines.', funFact: 'Bright yellow sulfur crystals grow around volcano vents!' },
  { atomicNumber: 17, symbol: 'Cl', name: 'Chlorine', family: 'halogen', group: 17, period: 3, protons: 17, neutrons: 18, electrons: 17, state: 'Gas', everydayUse: 'Keeping swimming pools clean and making salt.', funFact: 'Alone it is green gas, but with sodium it becomes safe table salt!' },
  { atomicNumber: 18, symbol: 'Ar', name: 'Argon', family: 'noble-gas', group: 18, period: 3, protons: 18, neutrons: 22, electrons: 18, state: 'Gas', everydayUse: 'Inside light bulbs and energy-saving windows.', funFact: 'Argon means "lazy" because it rarely reacts with anything!' },
  { atomicNumber: 19, symbol: 'K', name: 'Potassium', family: 'alkali-metal', group: 1, period: 4, protons: 19, neutrons: 20, electrons: 19, state: 'Solid', everydayUse: 'Helps nerves and muscles work (found in bananas!).', funFact: 'Its symbol K comes from Kalium!' },
  { atomicNumber: 20, symbol: 'Ca', name: 'Calcium', family: 'alkaline-earth', group: 2, period: 4, protons: 20, neutrons: 20, electrons: 20, state: 'Solid', everydayUse: 'Strong bones, teeth, milk, and seashells.', funFact: 'Over 99% of your bodys calcium lives in your bones and teeth!' },
  { atomicNumber: 26, symbol: 'Fe', name: 'Iron', family: 'transition-metal', group: 8, period: 4, protons: 26, neutrons: 30, electrons: 26, state: 'Solid', everydayUse: 'Steel bridges, magnets, and red blood cells.', funFact: 'Rusty iron dust is what makes Mars look red!' },
  { atomicNumber: 29, symbol: 'Cu', name: 'Copper', family: 'transition-metal', group: 11, period: 4, protons: 29, neutrons: 35, electrons: 29, state: 'Solid', everydayUse: 'Electric wires and reddish-brown coins.', funFact: 'The Statue of Liberty is coated in green weathered copper!' },
  { atomicNumber: 47, symbol: 'Ag', name: 'Silver', family: 'transition-metal', group: 11, period: 5, protons: 47, neutrons: 61, electrons: 47, state: 'Solid', everydayUse: 'Mirrors, jewelry, and top-speed electronics.', funFact: 'Silver conducts electricity better than any other metal!' },
  { atomicNumber: 50, symbol: 'Sn', name: 'Tin', family: 'post-transition', group: 14, period: 5, protons: 50, neutrons: 69, electrons: 50, state: 'Solid', everydayUse: 'Protective food cans and bronze statues.', funFact: 'Bending a pure tin bar makes a crackling "tin cry" sound!' },
  { atomicNumber: 53, symbol: 'I', name: 'Iodine', family: 'halogen', group: 17, period: 5, protons: 53, neutrons: 74, electrons: 53, state: 'Solid', everydayUse: 'Healthy thyroid nutrition and antiseptic wipes.', funFact: 'When warmed, solid iodine turns straight into violet gas!' },
  { atomicNumber: 54, symbol: 'Xe', name: 'Xenon', family: 'noble-gas', group: 18, period: 5, protons: 54, neutrons: 77, electrons: 54, state: 'Gas', everydayUse: 'Camera flashes and spacecraft ion thrusters.', funFact: 'Deep space probes like Dawn use glowing blue xenon engines!' },
  { atomicNumber: 79, symbol: 'Au', name: 'Gold', family: 'transition-metal', group: 11, period: 6, protons: 79, neutrons: 118, electrons: 79, state: 'Solid', everydayUse: 'Spacecraft heat shields, jewelry, and chips.', funFact: 'Gold never rusts, even after thousands of years!' },
  { atomicNumber: 80, symbol: 'Hg', name: 'Mercury', family: 'transition-metal', group: 12, period: 6, protons: 80, neutrons: 121, electrons: 80, state: 'Liquid', everydayUse: 'Historical thermometers and special lab lamps.', funFact: 'The only metal that stays liquid at room temperature!' },
];

export interface ElementWordPuzzle {
  word: string;
  symbols: string[];
  hint: string;
}

export const ELEMENT_WORDS: ElementWordPuzzle[] = [
  { word: 'CAR', symbols: ['C', 'Ar'], hint: 'Carbon + Argon spells a vehicle you drive.' },
  { word: 'FISH', symbols: ['F', 'I', 'S', 'H'], hint: 'Four non-metal/halogen symbols for a swimming pet!' },
  { word: 'COIN', symbols: ['C', 'O', 'I', 'N'], hint: 'Four symbols for shiny pocket money.' },
  { word: 'SINK', symbols: ['S', 'I', 'N', 'K'], hint: 'Where you wash your hands (Sulfur + Iodine + Nitrogen + Potassium).' },
  { word: 'SPIN', symbols: ['S', 'P', 'I', 'N'], hint: 'What planets do around their axis!' },
  { word: 'CHIP', symbols: ['C', 'H', 'I', 'P'], hint: 'A crispy snack or computer brain part.' },
  { word: 'BAG', symbols: ['B', 'Ag'], hint: 'Boron + Silver spells something you pack books in.' },
  { word: 'CALF', symbols: ['C', 'Al', 'F'], hint: 'Carbon + Aluminum + Fluorine spells a baby cow!' },
];

export interface FamilySortItem {
  symbol: string;
  family: ElementFamily;
}

export const FAMILY_SORT_CHALLENGES: FamilySortItem[] = [
  { symbol: 'He', family: 'noble-gas' },
  { symbol: 'Li', family: 'alkali-metal' },
  { symbol: 'F', family: 'halogen' },
  { symbol: 'Fe', family: 'transition-metal' },
  { symbol: 'Ne', family: 'noble-gas' },
  { symbol: 'Na', family: 'alkali-metal' },
  { symbol: 'Cl', family: 'halogen' },
  { symbol: 'Au', family: 'transition-metal' },
  { symbol: 'Ar', family: 'noble-gas' },
  { symbol: 'K', family: 'alkali-metal' },
];

export const SORTABLE_FAMILIES: ElementFamily[] = [
  'noble-gas',
  'alkali-metal',
  'halogen',
  'transition-metal',
];

export interface AtomTarget {
  symbol: string;
  name: string;
  protons: number;
  neutrons: number;
  electrons: number;
  hint: string;
}

export const ATOM_TARGETS: AtomTarget[] = [
  { symbol: 'H', name: 'Hydrogen', protons: 1, neutrons: 0, electrons: 1, hint: 'Lightest atom: 1 proton, 0 neutrons, 1 electron.' },
  { symbol: 'He', name: 'Helium', protons: 2, neutrons: 2, electrons: 2, hint: 'Balloon gas: 2 protons, 2 neutrons, 2 electrons.' },
  { symbol: 'Li', name: 'Lithium', protons: 3, neutrons: 4, electrons: 3, hint: 'Battery metal: 3 protons, 4 neutrons, 3 electrons.' },
  { symbol: 'C', name: 'Carbon', protons: 6, neutrons: 6, electrons: 6, hint: 'Life atom: 6 protons, 6 neutrons, 6 electrons.' },
  { symbol: 'N', name: 'Nitrogen', protons: 7, neutrons: 7, electrons: 7, hint: 'Main air gas: 7 protons, 7 neutrons, 7 electrons.' },
  { symbol: 'O', name: 'Oxygen', protons: 8, neutrons: 8, electrons: 8, hint: 'Breathable gas: 8 protons, 8 neutrons, 8 electrons.' },
];

export interface EvaluatedAtom {
  element: ElementData | null;
  charge: number;
  isNeutral: boolean;
  isStable: boolean;
}

export function evaluateAtom(protons: number, neutrons: number, electrons: number): EvaluatedAtom {
  const element = ELEMENTS.find((e) => e.protons === protons) ?? null;
  const charge = protons - electrons;
  const isNeutral = charge === 0;
  const isStable = element !== null && Math.abs(neutrons - element.neutrons) <= 1;
  return { element, charge, isNeutral, isStable };
}

export function matchesAtomTarget(
  target: AtomTarget,
  protons: number,
  neutrons: number,
  electrons: number
): boolean {
  return protons === target.protons && neutrons === target.neutrons && electrons === target.electrons;
}

export interface ChemistryRecipe {
  id: string;
  formula: string;
  name: string;
  icon: string;
  color: string;
  ingredients: Record<string, number>;
  use: string;
  reactionFact: string;
}

export const LAB_ELEMENTS: string[] = ['H', 'O', 'Na', 'Cl', 'C', 'N'];

export const CHEMISTRY_RECIPES: ChemistryRecipe[] = [
  {
    id: 'h2o',
    formula: 'H2O',
    name: 'Water',
    icon: '💧',
    color: '#38BDF8',
    ingredients: { H: 2, O: 1 },
    use: 'Drinking, oceans, clouds, and all living cells!',
    reactionFact: 'Two Hydrogen atoms share electrons with one Oxygen atom.',
  },
  {
    id: 'nacl',
    formula: 'NaCl',
    name: 'Table Salt',
    icon: '🧂',
    color: '#FDE68A',
    ingredients: { Na: 1, Cl: 1 },
    use: 'Seasoning tasty food and preserving snacks!',
    reactionFact: 'Sodium gives one electron to Chlorine, forming crisp crystal cubes.',
  },
  {
    id: 'co2',
    formula: 'CO2',
    name: 'Carbon Dioxide',
    icon: '🫧',
    color: '#94A3B8',
    ingredients: { C: 1, O: 2 },
    use: 'Fizzy soda bubbles and plant photosynthesis!',
    reactionFact: 'One Carbon atom bonds with two Oxygen atoms when you breathe out.',
  },
  {
    id: 'o2',
    formula: 'O2',
    name: 'Oxygen Gas',
    icon: '🌬️',
    color: '#4ADE80',
    ingredients: { O: 2 },
    use: 'Keeps humans and animals breathing happily!',
    reactionFact: 'Two Oxygen atoms pair tightly together in the air we inhale.',
  },
  {
    id: 'ch4',
    formula: 'CH4',
    name: 'Methane',
    icon: '🔵',
    color: '#60A5FA',
    ingredients: { C: 1, H: 4 },
    use: 'Natural gas fuel and blue haze clouds on Neptune.',
    reactionFact: 'One Carbon sits in the center surrounded by four Hydrogens.',
  },
  {
    id: 'nh3',
    formula: 'NH3',
    name: 'Ammonia',
    icon: '🧪',
    color: '#C084FC',
    ingredients: { N: 1, H: 3 },
    use: 'Helping farm plants grow tall and making cleaners.',
    reactionFact: 'One Nitrogen atom bonds with three Hydrogen atoms.',
  },
];

export function evaluateLabBeaker(counts: Record<string, number>): ChemistryRecipe | null {
  const nonZero = Object.entries(counts).filter(([, v]) => v > 0);
  if (nonZero.length === 0) return null;

  for (const recipe of CHEMISTRY_RECIPES) {
    const reqEntries = Object.entries(recipe.ingredients);
    if (reqEntries.length !== nonZero.length) continue;
    const allMatch = reqEntries.every(([sym, qty]) => counts[sym] === qty);
    if (allMatch) return recipe;
  }
  return null;
}

export function getElementBySymbol(symbol: string): ElementData | undefined {
  return ELEMENTS.find((e) => e.symbol === symbol);
}
