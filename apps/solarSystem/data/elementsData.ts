export type ElementFamily =
  | 'nonmetal'
  | 'noble-gas'
  | 'alkali-metal'
  | 'alkaline-earth'
  | 'metalloid'
  | 'halogen'
  | 'transition-metal'
  | 'post-transition'
  | 'lanthanide'
  | 'actinide';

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
  lanthanide: {
    id: 'lanthanide',
    label: 'Lanthanide',
    color: '#F472B6',
    icon: '💎',
    summary: 'Rare-earth metals used in super-strong magnets, lasers, and bright screens.',
  },
  actinide: {
    id: 'actinide',
    label: 'Actinide',
    color: '#FB7185',
    icon: '☢️',
    summary: 'Heavy radioactive elements, including many created in physics labs.',
  },
};

export interface ElementData {
  atomicNumber: number;
  symbol: string;
  name: string;
  funName: string;
  family: ElementFamily;
  group: number;
  period: number;
  protons: number;
  neutrons: number;
  electrons: number;
  state: 'Gas' | 'Liquid' | 'Solid';
  everydayUse: string;
  funFact: string;
  isStarter?: boolean;
  series?: 'lanthanide' | 'actinide';
}

const STARTER_ATOMIC_NUMBERS = new Set<number>([
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
  11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
  26, 29, 47, 50, 53, 54, 79, 80,
]);

type CompactElement = [
  atomicNumber: number,
  symbol: string,
  name: string,
  funName: string,
  family: ElementFamily,
  group: number,
  period: number,
  neutrons: number,
  state: 'Gas' | 'Liquid' | 'Solid',
  everydayUse: string,
  funFact: string,
  series?: 'lanthanide' | 'actinide',
];

const RAW_ELEMENTS: CompactElement[] = [
  // Period 1
  [1, 'H', 'Hydrogen', 'Star Fuel', 'nonmetal', 1, 1, 0, 'Gas', 'Fueling stars and making water (H2O).', 'The lightest and most abundant element in the universe!'],
  [2, 'He', 'Helium', 'Squeaky Balloon', 'noble-gas', 18, 1, 2, 'Gas', 'Floating party balloons and blimps.', 'First spotted in sunlight before being found on Earth!'],

  // Period 2
  [3, 'Li', 'Lithium', 'Battery Spark', 'alkali-metal', 1, 2, 4, 'Solid', 'Rechargeable tablet and phone batteries.', 'So light that it can float right on top of water!'],
  [4, 'Be', 'Beryllium', 'Emerald Metal', 'alkaline-earth', 2, 2, 5, 'Solid', 'Space telescope mirrors and emerald gems.', 'Used on the James Webb Space Telescope gold mirrors!'],
  [5, 'B', 'Boron', 'Firework Green', 'metalloid', 13, 2, 6, 'Solid', 'Heat-proof lab glass and sports gear.', 'Gives green sparks in colorful fireworks!'],
  [6, 'C', 'Carbon', 'Diamond Maker', 'nonmetal', 14, 2, 6, 'Solid', 'Pencils, diamonds, and every living cell.', 'Pencil graphite and sparkling diamonds are both pure carbon!'],
  [7, 'N', 'Nitrogen', 'Air Blanket', 'nonmetal', 15, 2, 7, 'Gas', 'Makes up 78% of the air you breathe.', 'Liquid nitrogen is cold enough to freeze ice cream in seconds!'],
  [8, 'O', 'Oxygen', 'Breath of Life', 'nonmetal', 16, 2, 8, 'Gas', 'Breathing and keeping campfires glowing.', 'Makes up about 21% of Earths air and 65% of your body mass.'],
  [9, 'F', 'Fluorine', 'Tooth Guard', 'halogen', 17, 2, 10, 'Gas', 'Fluoride in toothpaste keeps teeth strong.', 'The most chemically reactive element on the periodic table!'],
  [10, 'Ne', 'Neon', 'Glow Sign', 'noble-gas', 18, 2, 10, 'Gas', 'Glowing orange-red open signs at night.', 'Its name comes from the Greek word for "new"!'],

  // Period 3
  [11, 'Na', 'Sodium', 'Salt Buddy', 'alkali-metal', 1, 3, 12, 'Solid', 'Pairs with chlorine to make table salt (NaCl).', 'Pure sodium is soft enough to slice with a butter knife!'],
  [12, 'Mg', 'Magnesium', 'White Flash', 'alkaline-earth', 2, 3, 12, 'Solid', 'Light bike frames and chlorophyll in leaves.', 'Burns with a dazzling bright white flame!'],
  [13, 'Al', 'Aluminum', 'Foil Flyer', 'post-transition', 13, 3, 14, 'Solid', 'Soda cans, kitchen foil, and airplane wings.', 'The most abundant metal in Earths crust!'],
  [14, 'Si', 'Silicon', 'Chip Builder', 'metalloid', 14, 3, 14, 'Solid', 'Computer microchips, solar panels, and sand.', 'Beach sand is mostly made of silicon and oxygen!'],
  [15, 'P', 'Phosphorus', 'Match Striker', 'nonmetal', 15, 3, 16, 'Solid', 'Match tips, DNA, and strong healthy bones.', 'Its name means "light-bearer" because it can glow faintly!'],
  [16, 'S', 'Sulfur', 'Volcano Yellow', 'nonmetal', 16, 3, 16, 'Solid', 'Volcanic minerals, rubber tires, and medicines.', 'Bright yellow sulfur crystals grow around volcano vents!'],
  [17, 'Cl', 'Chlorine', 'Pool Keeper', 'halogen', 17, 3, 18, 'Gas', 'Keeping swimming pools clean and making salt.', 'Alone it is green gas, but with sodium it becomes safe table salt!'],
  [18, 'Ar', 'Argon', 'Lazy Gas', 'noble-gas', 18, 3, 22, 'Gas', 'Inside light bulbs and energy-saving windows.', 'Argon means "lazy" because it rarely reacts with anything!'],

  // Period 4
  [19, 'K', 'Potassium', 'Banana Power', 'alkali-metal', 1, 4, 20, 'Solid', 'Helps nerves and muscles work (found in bananas!).', 'Its symbol K comes from Kalium!'],
  [20, 'Ca', 'Calcium', 'Bone Builder', 'alkaline-earth', 2, 4, 20, 'Solid', 'Strong bones, teeth, milk, and seashells.', 'Over 99% of your bodys calcium lives in your bones and teeth!'],
  [21, 'Sc', 'Scandium', 'Bike Feather', 'transition-metal', 3, 4, 24, 'Solid', 'Ultra-light racing bikes and baseball bats.', 'Named after Scandinavia where it was first discovered.'],
  [22, 'Ti', 'Titanium', 'Space Armor', 'transition-metal', 4, 4, 26, 'Solid', 'Rockets, jet engines, and strong bike frames.', 'Named after the Titans of Greek myth for its strength!'],
  [23, 'V', 'Vanadium', 'Rainbow Steel', 'transition-metal', 5, 4, 28, 'Solid', 'Tough tools, wrenches, and car springs.', 'Can turn liquids green, blue, yellow, or violet!'],
  [24, 'Cr', 'Chromium', 'Mirror Bumper', 'transition-metal', 6, 4, 28, 'Solid', 'Shiny chrome bicycle rims and stainless steel.', 'Gives rubies their glowing red sparkle!'],
  [25, 'Mn', 'Manganese', 'Rail Hardener', 'transition-metal', 7, 4, 30, 'Solid', 'Railroad tracks and heavy steel safes.', 'Helps purple glass get its color!'],
  [26, 'Fe', 'Iron', 'Red Planet Metal', 'transition-metal', 8, 4, 30, 'Solid', 'Steel bridges, magnets, and red blood cells.', 'Rusty iron dust is what makes Mars look red!'],
  [27, 'Co', 'Cobalt', 'Deep Blue Paint', 'transition-metal', 9, 4, 32, 'Solid', 'Strong magnets and vibrant blue pottery glaze.', 'Named after mischievous German mine sprites called kobolds!'],
  [28, 'Ni', 'Nickel', 'Coin Tough', 'transition-metal', 10, 4, 31, 'Solid', 'Coins, guitar strings, and stainless forks.', 'Makes up a big chunk of Earths hot metal core!'],
  [29, 'Cu', 'Copper', 'Penny Wire', 'transition-metal', 11, 4, 35, 'Solid', 'Electric wires and reddish-brown coins.', 'The Statue of Liberty is coated in green weathered copper!'],
  [30, 'Zn', 'Zinc', 'Rust Shield', 'transition-metal', 12, 4, 35, 'Solid', 'Sunscreen lotion and rust-proof steel roofs.', 'Modern US pennies are mostly zinc wrapped in thin copper.'],
  [31, 'Ga', 'Gallium', 'Melting Spoon', 'post-transition', 13, 4, 39, 'Solid', 'LED lights and colorful phone screens.', 'Solid at room temperature yet melts right in your warm hand!'],
  [32, 'Ge', 'Germanium', 'Lens Helper', 'metalloid', 14, 4, 41, 'Solid', 'Fiber-optic internet cables and camera lenses.', 'Used in early transistors that launched computers!'],
  [33, 'As', 'Arsenic', 'Old Alchemy', 'metalloid', 15, 4, 42, 'Solid', 'Specialized semiconductors and tiny LED chips.', 'Famous in mystery stories, though handled carefully in labs.'],
  [34, 'Se', 'Selenium', 'Moon Copier', 'nonmetal', 16, 4, 45, 'Solid', 'Photocopiers, solar cells, and Brazil nuts.', 'Named after Selene, the Greek goddess of the Moon!'],
  [35, 'Br', 'Bromine', 'Red Liquid', 'halogen', 17, 4, 45, 'Liquid', 'Flame-resistant fabrics and water testing.', 'One of only two elements liquid at room temperature!'],
  [36, 'Kr', 'Krypton', 'Superman Gas', 'noble-gas', 18, 4, 48, 'Gas', 'High-speed camera flashes and airport runway lights.', 'Named from Greek meaning "the hidden one" (real, not green rock!).'],

  // Period 5
  [37, 'Rb', 'Rubidium', 'Red Spark', 'alkali-metal', 1, 5, 48, 'Solid', 'Atomic clocks and purple-red firework bursts.', 'So reactive that it pops into flame when touching air!'],
  [38, 'Sr', 'Strontium', 'Crimson Rocket', 'alkaline-earth', 2, 5, 50, 'Solid', 'Bright red fireworks and glowing exit signs.', 'Named after the tiny Scottish village of Strontian.'],
  [39, 'Y', 'Yttrium', 'Laser Spark', 'transition-metal', 3, 5, 50, 'Solid', 'Red LED TV phosphors and precision lasers.', 'One of four elements named after Ytterby, Sweden!'],
  [40, 'Zr', 'Zirconium', 'Fake Diamond', 'transition-metal', 4, 5, 51, 'Solid', 'Sparkling cubic zirconia gems and heat shields.', 'Zircon crystals are some of the oldest rocks on Earth.'],
  [41, 'Nb', 'Niobium', 'Magnet Wire', 'transition-metal', 5, 5, 52, 'Solid', 'MRI scanner magnets and rocket engine nozzles.', 'Turns dazzling rainbow colors when zapped with electricity!'],
  [42, 'Mo', 'Molybdenum', 'Heat Guard', 'transition-metal', 6, 5, 54, 'Solid', 'Strong aircraft parts and tough steel bolts.', 'Has one of the highest melting points of all metals!'],
  [43, 'Tc', 'Technetium', 'First Lab Atom', 'transition-metal', 7, 5, 55, 'Solid', 'Medical imaging scans inside hospitals.', 'The very first element ever created artificially by humans!'],
  [44, 'Ru', 'Ruthenium', 'Pen Tip', 'transition-metal', 8, 5, 57, 'Solid', 'Durable electrical contacts and fountain pen tips.', 'Hardens platinum and palladium for tough electronics.'],
  [45, 'Rh', 'Rhodium', 'Super Shine', 'transition-metal', 9, 5, 58, 'Solid', 'Ultra-reflective mirrors and jewelry plating.', 'Even rarer and often pricier than solid gold!'],
  [46, 'Pd', 'Palladium', 'Clean Air Metal', 'transition-metal', 10, 5, 60, 'Solid', 'Car exhaust scrubbers and white gold rings.', 'Can soak up 900 times its own volume of hydrogen gas!'],
  [47, 'Ag', 'Silver', 'Mirror Shine', 'transition-metal', 11, 5, 61, 'Solid', 'Mirrors, jewelry, and top-speed electronics.', 'Silver conducts electricity better than any other metal!'],
  [48, 'Cd', 'Cadmium', 'Paint Yellow', 'transition-metal', 12, 5, 64, 'Solid', 'Older rechargeable cells and artist pigments.', 'Gives bright sunflower-yellow paint its vivid hue.'],
  [49, 'In', 'Indium', 'Touchscreen Film', 'post-transition', 13, 5, 66, 'Solid', 'Clear touch layers on phone and tablet screens.', 'Soft enough to bend by hand and makes a soft squeak!'],
  [50, 'Sn', 'Tin', 'Can Shield', 'post-transition', 14, 5, 69, 'Solid', 'Protective food cans and bronze statues.', 'Bending a pure tin bar makes a crackling "tin cry" sound!'],
  [51, 'Sb', 'Antimony', 'Mascara Mineral', 'metalloid', 15, 5, 71, 'Solid', 'Flame-retardant plastics and antique makeup.', 'Ancient Egyptians used dark antimony paste as eyeliner!'],
  [52, 'Te', 'Tellurium', 'Earth Element', 'metalloid', 16, 5, 76, 'Solid', 'Solar panels and fast DVD/Blu-ray coatings.', 'Named after Tellus, the Roman word for planet Earth!'],
  [53, 'I', 'Iodine', 'Violet Vapor', 'halogen', 17, 5, 74, 'Solid', 'Healthy thyroid nutrition and antiseptic wipes.', 'When warmed, solid iodine turns straight into violet gas!'],
  [54, 'Xe', 'Xenon', 'Ion Thruster', 'noble-gas', 18, 5, 77, 'Gas', 'Camera flashes and spacecraft ion thrusters.', 'Deep space probes like Dawn use glowing blue xenon engines!'],

  // Period 6 (Main)
  [55, 'Cs', 'Cesium', 'Clock Keeper', 'alkali-metal', 1, 6, 78, 'Solid', 'Ultra-accurate GPS satellite atomic clocks.', 'Counts 9,192,631,770 ticks to define one exact second!'],
  [56, 'Ba', 'Barium', 'Green Burst', 'alkaline-earth', 2, 6, 81, 'Solid', 'Green firework bursts and medical X-ray drinks.', 'Its name means "heavy" because its minerals feel weighty.'],

  // Lanthanides (57-71, Period 6, series 'lanthanide')
  [57, 'La', 'Lanthanum', 'Cinema Lamp', 'lanthanide', 3, 6, 82, 'Solid', 'Movie studio lights and camera lenses.', 'Leader of the entire Lanthanide rare-earth row!'],
  [58, 'Ce', 'Cerium', 'Flint Spark', 'lanthanide', 3, 6, 82, 'Solid', 'Camping fire strikers and glass polishers.', 'Named after the dwarf planet Ceres!'],
  [59, 'Pr', 'Praseodymium', 'Goggle Tint', 'lanthanide', 3, 6, 82, 'Solid', 'Protective glassblower goggles and bright green glass.', 'One of the longest element names on the table!'],
  [60, 'Nd', 'Neodymium', 'Super Magnet', 'lanthanide', 3, 6, 84, 'Solid', 'Earbuds, electric motors, and mighty desk magnets.', 'Makes the strongest permanent magnets you can hold!'],
  [61, 'Pm', 'Promethium', 'Fire Myth', 'lanthanide', 3, 6, 84, 'Solid', 'Tiny space batteries and faint glow dials.', 'Named after Prometheus who brought fire in Greek myth.'],
  [62, 'Sm', 'Samarium', 'Guitar Pickup', 'lanthanide', 3, 6, 88, 'Solid', 'High-heat magnets in electric guitars and jets.', 'Stays magnetic even when super hot!'],
  [63, 'Eu', 'Europium', 'Money Glow', 'lanthanide', 3, 6, 89, 'Solid', 'Anti-counterfeit UV ink on Euro banknotes.', 'Makes red and blue screen pixels glow brightly!'],
  [64, 'Gd', 'Gadolinium', 'MRI Helper', 'lanthanide', 3, 6, 93, 'Solid', 'Helps doctors see crystal-clear MRI scans.', 'Named after chemist Johan Gadolin.'],
  [65, 'Tb', 'Terbium', 'Green Screen', 'lanthanide', 3, 6, 94, 'Solid', 'Green glow in TV displays and sound speakers.', 'Another Ytterby, Sweden namesake element!'],
  [66, 'Dy', 'Dysprosium', 'Hard-to-Get', 'lanthanide', 3, 6, 97, 'Solid', 'Electric car drive motors and wind turbines.', 'Its name means "hard to get" in Greek!'],
  [67, 'Ho', 'Holmium', 'Laser Beam', 'lanthanide', 3, 6, 98, 'Solid', 'Eye-safe surgical lasers and strong magnets.', 'Has the strongest natural magnetic field of any element.'],
  [68, 'Er', 'Erbium', 'Pink Fiber', 'lanthanide', 3, 6, 99, 'Solid', 'Boosts undersea internet cables and pink glass.', 'Gives pretty rose-pink tint to sunglasses!'],
  [69, 'Tm', 'Thulium', 'Pocket X-Ray', 'lanthanide', 3, 6, 100, 'Solid', 'Portable medical X-ray machines.', 'The rarest stable rare-earth metal on Earth!'],
  [70, 'Yb', 'Ytterbium', 'Optical Clock', 'lanthanide', 3, 6, 103, 'Solid', 'Next-gen atomic clocks and fiber lasers.', 'Named for the famous quarry village Ytterby!'],
  [71, 'Lu', 'Lutetium', 'Dense Star', 'lanthanide', 3, 6, 104, 'Solid', 'PET scan detectors in research hospitals.', 'The heaviest and hardest metal in the Lanthanides!'],

  // Period 6 (Main continued)
  [72, 'Hf', 'Hafnium', 'Reactor Rod', 'transition-metal', 4, 6, 106, 'Solid', 'Microchip insulators and submarine reactors.', 'Named after Hafnia, the old Latin name for Copenhagen!'],
  [73, 'Ta', 'Tantalum', 'Tiny Capacitor', 'transition-metal', 5, 6, 108, 'Solid', 'Micro capacitors inside every smartphone.', 'Resists rust and acid so well doctors use it in implants!'],
  [74, 'W', 'Tungsten', 'Bulb Champ', 'transition-metal', 6, 6, 110, 'Solid', 'Classic light-bulb filaments and dart tips.', 'Highest melting point of all pure metals (3,422 degrees C)!'],
  [75, 'Re', 'Rhenium', 'Jet Blade', 'transition-metal', 7, 6, 111, 'Solid', 'Super-hot jet turbine blades and rockets.', 'One of the last natural elements ever discovered (1925).'],
  [76, 'Os', 'Osmium', 'Heavyweight', 'transition-metal', 8, 6, 114, 'Solid', 'Ultra-hard fountain pen nibs and compass pivots.', 'The densest natural element on Earth!'],
  [77, 'Ir', 'Iridium', 'Dino Clue', 'transition-metal', 9, 6, 115, 'Solid', 'Spark plugs and studying ancient asteroids.', 'A thin iridium layer marks the dinosaur asteroid impact!'],
  [78, 'Pt', 'Platinum', 'Royal Metal', 'transition-metal', 10, 6, 117, 'Solid', 'Fine jewelry, lab tools, and clean-car parts.', 'So rare that all mined platinum fits inside one small room!'],
  [79, 'Au', 'Gold', 'Pirate Treasure', 'transition-metal', 11, 6, 118, 'Solid', 'Spacecraft heat shields, jewelry, and chips.', 'Gold never rusts, even after thousands of years!'],
  [80, 'Hg', 'Mercury', 'Liquid Metal', 'transition-metal', 12, 6, 121, 'Liquid', 'Historical thermometers and special lab lamps.', 'The only metal that stays liquid at room temperature!'],
  [81, 'Tl', 'Thallium', 'Green Sprout', 'post-transition', 13, 6, 123, 'Solid', 'Special infrared optics and night-vision lenses.', 'Named for its bright green spectral line like a young leaf.'],
  [82, 'Pb', 'Lead', 'X-Ray Apron', 'post-transition', 14, 6, 125, 'Solid', 'Shielding aprons at the dentist and heavy weights.', 'Its symbol Pb comes from Latin "plumbum" (plumbing!).'],
  [83, 'Bi', 'Bismuth', 'Crystal Stairs', 'post-transition', 15, 6, 126, 'Solid', 'Stomach medicine and rainbow hopper crystals.', 'Cools into dazzling metallic rainbow pyramid crystals!'],
  [84, 'Po', 'Polonium', 'Brush Dust', 'post-transition', 16, 6, 125, 'Solid', 'Anti-static lab brushes and space heaters.', 'Discovered by Marie Curie and named after her home, Poland!'],
  [85, 'At', 'Astatine', 'Rare Ghost', 'halogen', 17, 6, 125, 'Solid', 'Studied in labs for targeted cancer science.', 'Less than one ounce exists naturally in Earths crust at once!'],
  [86, 'Rn', 'Radon', 'Basement Gas', 'noble-gas', 18, 6, 136, 'Gas', 'Tracked with home detectors for air safety.', 'The heaviest naturally occurring noble gas.'],

  // Period 7 (Main)
  [87, 'Fr', 'Francium', 'Blink Metal', 'alkali-metal', 1, 7, 136, 'Solid', 'Studied in tiny laser traps inside physics labs.', 'Decays so fast half of it vanishes in just 22 minutes!'],
  [88, 'Ra', 'Radium', 'Glow Rock', 'alkaline-earth', 2, 7, 138, 'Solid', 'Early glow-in-the-dark dials (historic science).', 'Discovered by Marie and Pierre Curie in 1898!'],

  // Actinides (89-103, Period 7, series 'actinide')
  [89, 'Ac', 'Actinium', 'Ray Starter', 'actinide', 3, 7, 138, 'Solid', 'Medical research and neutron science.', 'Gives the entire Actinide row its name!'],
  [90, 'Th', 'Thorium', 'Thunder Metal', 'actinide', 3, 7, 142, 'Solid', 'High-tech lantern mantles and future energy studies.', 'Named after Thor, the Norse god of thunder!'],
  [91, 'Pa', 'Protactinium', 'Parent Atom', 'actinide', 3, 7, 140, 'Solid', 'Dating ancient ocean sediments.', 'Super rare silvery metal studied only in labs.'],
  [92, 'U', 'Uranium', 'Atom Power', 'actinide', 3, 7, 146, 'Solid', 'Nuclear power plants and giant ship engines.', 'Named after the planet Uranus discovered 8 years earlier!'],
  [93, 'Np', 'Neptunium', 'Blue Planet Atom', 'actinide', 3, 7, 144, 'Solid', 'Neutron detectors and deep-space research.', 'Named after Neptune, the next planet past Uranus!'],
  [94, 'Pu', 'Plutonium', 'Rover Battery', 'actinide', 3, 7, 150, 'Solid', 'Radioisotope heaters on Mars rovers and Voyager!', 'Named after Pluto, continuing the planet naming trend!'],
  [95, 'Am', 'Americium', 'Smoke Watcher', 'actinide', 3, 7, 148, 'Solid', 'Tiny trace inside everyday home smoke detectors!', 'Keeps families safe by sensing smoke particles!'],
  [96, 'Cm', 'Curium', 'Curie Tribute', 'actinide', 3, 7, 151, 'Solid', 'Mars rover rock-scanner alpha sources.', 'Honors scientists Marie and Pierre Curie!'],
  [97, 'Bk', 'Berkelium', 'Campus Atom', 'actinide', 3, 7, 150, 'Solid', 'Created in particle accelerators for research.', 'Named after Berkeley, California!'],
  [98, 'Cf', 'Californium', 'Golden Star', 'actinide', 3, 7, 153, 'Solid', 'Airport scanners and starting nuclear reactors.', 'Emits tons of neutrons from a speck the size of dust!'],
  [99, 'Es', 'Einsteinium', 'Genius Atom', 'actinide', 3, 7, 153, 'Solid', 'Pure physics research at national labs.', 'Named in honor of Albert Einstein!'],
  [100, 'Fm', 'Fermium', 'Century Atom', 'actinide', 3, 7, 157, 'Solid', 'Created one atom at a time in experiments.', 'Honors physicist Enrico Fermi (#100)!'],
  [101, 'Md', 'Mendelevium', 'Table Father', 'actinide', 3, 7, 157, 'Solid', 'Heavy-element chemistry research.', 'Named after Dmitri Mendeleev, inventor of the Periodic Table!'],
  [102, 'No', 'Nobelium', 'Prize Atom', 'actinide', 3, 7, 157, 'Solid', 'Particle-beam laboratory studies.', 'Honors Alfred Nobel, creator of the Nobel Prize!'],
  [103, 'Lr', 'Lawrencium', 'Cyclotron Champ', 'actinide', 3, 7, 163, 'Solid', 'Created briefly inside cyclotrons.', 'Final element in the Actinide series!'],

  // Period 7 (Main continued)
  [104, 'Rf', 'Rutherfordium', 'Nucleus Finder', 'transition-metal', 4, 7, 163, 'Solid', 'Super-heavy atom research.', 'Honors Ernest Rutherford, discoverer of the atomic nucleus!'],
  [105, 'Db', 'Dubnium', 'Lab Twin', 'transition-metal', 5, 7, 163, 'Solid', 'Studied only in high-energy labs.', 'Named after the Russian science town Dubna.'],
  [106, 'Sg', 'Seaborgium', 'Living Honor', 'transition-metal', 6, 7, 163, 'Solid', 'Super-heavy element studies.', 'Named after Glenn Seaborg while he was still alive!'],
  [107, 'Bh', 'Bohrium', 'Shell Genius', 'transition-metal', 7, 7, 163, 'Solid', 'Research into heavy metal bonding.', 'Honors Niels Bohr, creator of the Bohr electron-shell model!'],
  [108, 'Hs', 'Hassium', 'German Lab', 'transition-metal', 8, 7, 169, 'Solid', 'Exists only for seconds in colliders.', 'Named after the German state of Hesse.'],
  [109, 'Mt', 'Meitnerium', 'Fission Pioneer', 'transition-metal', 9, 7, 169, 'Solid', 'Synthetic research element.', 'Honors brilliant physicist Lise Meitner!'],
  [110, 'Ds', 'Darmstadtium', 'Flash Atom', 'transition-metal', 10, 7, 171, 'Solid', 'Created by smashing nickel into lead.', 'Named for Darmstadt, Germany!'],
  [111, 'Rg', 'Roentgenium', 'X-Ray Hero', 'transition-metal', 11, 7, 171, 'Solid', 'Super-heavy coin-group research atom.', 'Honors Wilhelm Roentgen, discoverer of X-rays!'],
  [112, 'Cn', 'Copernicium', 'Sun Center', 'transition-metal', 12, 7, 173, 'Solid', 'Brief heavy-atom collider studies.', 'Honors Nicolaus Copernicus, who mapped Earth orbiting the Sun!'],
  [113, 'Nh', 'Nihonium', 'Sunrise Atom', 'post-transition', 13, 7, 173, 'Solid', 'Synthetic physics milestone.', 'First element discovered in Asia (Japan = Nihon)!'],
  [114, 'Fl', 'Flerovium', 'Island Hunter', 'post-transition', 14, 7, 175, 'Solid', 'Testing super-heavy stability theory.', 'Could act unusually calm and gas-like for a metal!'],
  [115, 'Mc', 'Moscovium', 'Quick Giant', 'post-transition', 15, 7, 175, 'Solid', 'Collider research into element 115.', 'Named after the Moscow region of Russia.'],
  [116, 'Lv', 'Livermorium', 'Bay Lab Atom', 'post-transition', 16, 7, 177, 'Solid', 'Synthetic super-heavy lab element.', 'Honors Lawrence Livermore National Laboratory!'],
  [117, 'Ts', 'Tennessine', 'Volunteer Atom', 'halogen', 17, 7, 177, 'Solid', 'Heavy halogen lab experiments.', 'Named after the US state of Tennessee!'],
  [118, 'Og', 'Oganesson', 'Heavyweight Champ', 'noble-gas', 18, 7, 176, 'Gas', 'Heaviest known element on Earth!', 'Named for physicist Yuri Oganessian (#118)!'],
];

export const ALL_ELEMENTS: ElementData[] = RAW_ELEMENTS.map(
  ([atomicNumber, symbol, name, funName, family, group, period, neutrons, state, everydayUse, funFact, series]) => {
    const resolvedSeries =
      series ?? (family === 'lanthanide' ? 'lanthanide' : family === 'actinide' ? 'actinide' : undefined);
    return {
      atomicNumber,
      symbol,
      name,
      funName,
      family,
      group,
      period,
      protons: atomicNumber,
      neutrons,
      electrons: atomicNumber,
      state,
      everydayUse,
      funFact,
      ...(STARTER_ATOMIC_NUMBERS.has(atomicNumber) ? { isStarter: true } : {}),
      ...(resolvedSeries ? { series: resolvedSeries } : {}),
    };
  }
);

export const ELEMENTS: ElementData[] = ALL_ELEMENTS.filter((el) => el.isStarter);

export interface PeriodicTableGrid {
  mainRows: Array<Array<ElementData | null>>;
  lanthanides: ElementData[];
  actinides: ElementData[];
  periodCount: number;
}

export function getPeriodicTableGrid(
  elements: ElementData[],
  mode: 'starter' | 'advanced'
): PeriodicTableGrid {
  const periodCount = mode === 'advanced' ? 7 : 6;
  const mainRows: Array<Array<ElementData | null>> = Array.from({ length: periodCount }, () =>
    Array.from({ length: 18 }, () => null)
  );
  const lanthanides: ElementData[] = [];
  const actinides: ElementData[] = [];

  for (const el of elements) {
    if (el.series === 'lanthanide') {
      lanthanides.push(el);
    } else if (el.series === 'actinide') {
      actinides.push(el);
    } else if (el.period >= 1 && el.period <= periodCount && el.group >= 1 && el.group <= 18) {
      mainRows[el.period - 1][el.group - 1] = el;
    }
  }

  lanthanides.sort((a, b) => a.atomicNumber - b.atomicNumber);
  actinides.sort((a, b) => a.atomicNumber - b.atomicNumber);

  return { mainRows, lanthanides, actinides, periodCount };
}

// Lookup set of valid main-table (period, group) positions so Starter mode shows subtle silhouettes
export const MAIN_TABLE_OCCUPIED_SLOTS: ReadonlySet<string> = new Set(
  ALL_ELEMENTS.filter((el) => !el.series).map((el) => `${el.period}-${el.group}`)
);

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
  const element = ALL_ELEMENTS.find((e) => e.protons === protons) ?? null;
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
  return ALL_ELEMENTS.find((e) => e.symbol === symbol);
}
