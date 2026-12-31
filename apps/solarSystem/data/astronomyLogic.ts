export interface FactCard {
  id: string;
  planetId: string;
  planetName: string;
  icon: string;
  clue: string;
  detail: string;
}

export const PLANET_FACT_CARDS: FactCard[] = [
  {
    id: 'fact-sun',
    planetId: 'sun',
    planetName: 'Sun',
    icon: '☀️',
    clue: 'Contains 99.8% of all the mass in our entire solar system.',
    detail: 'About 1 million Earths could fit inside this blazing yellow dwarf star!',
  },
  {
    id: 'fact-mercury',
    planetId: 'mercury',
    planetName: 'Mercury',
    icon: '🪨',
    clue: 'The smallest planet, completing a full year in just 88 Earth days.',
    detail: 'Even though it is closest to the Sun, it has no thick air to trap heat.',
  },
  {
    id: 'fact-venus',
    planetId: 'venus',
    planetName: 'Venus',
    icon: '🔥',
    clue: 'The hottest planet in the solar system and spins completely backwards.',
    detail: 'Thick carbon dioxide clouds trap heat at a scorching 462 degrees C!',
  },
  {
    id: 'fact-earth',
    planetId: 'earth',
    planetName: 'Earth',
    icon: '🌍',
    clue: 'The only known world covered 70% by liquid water oceans and life.',
    detail: 'Earth zooms around the Sun at about 107,000 km per hour.',
  },
  {
    id: 'fact-mars',
    planetId: 'mars',
    planetName: 'Mars',
    icon: '🔴',
    clue: 'Home to Olympus Mons, the tallest volcano in the entire solar system.',
    detail: 'Rusty iron dust across its deserts gives Mars its bright red glow.',
  },
  {
    id: 'fact-jupiter',
    planetId: 'jupiter',
    planetName: 'Jupiter',
    icon: '🟠',
    clue: 'The biggest planet, hosting a Great Red Spot storm larger than Earth.',
    detail: 'Over 1,300 Earths could fit inside Jupiter, yet its day lasts under 10 hours!',
  },
  {
    id: 'fact-saturn',
    planetId: 'saturn',
    planetName: 'Saturn',
    icon: '🪐',
    clue: 'Famous for dazzling ice rings and so light it could float in water.',
    detail: 'Saturn leads the solar system with 146 known moons, including Titan.',
  },
  {
    id: 'fact-uranus',
    planetId: 'uranus',
    icon: '🩵',
    planetName: 'Uranus',
    clue: 'Rolls on its side around the Sun like a tilted blue barrel.',
    detail: 'Methane gas absorbs red light, giving Uranus its pale cyan color.',
  },
  {
    id: 'fact-neptune',
    planetId: 'neptune',
    planetName: 'Neptune',
    icon: '🔵',
    clue: 'The first planet discovered using math, blasted by supersonic winds.',
    detail: 'Winds on Neptune roar up to 2,100 km/h across deep blue clouds.',
  },
  {
    id: 'fact-pluto',
    planetId: 'pluto',
    planetName: 'Pluto',
    icon: '❄️',
    clue: 'An icy dwarf planet sporting a giant heart-shaped nitrogen glacier.',
    detail: 'Smaller than Earths Moon, Pluto orbits out in the chilly Kuiper Belt.',
  },
];

export interface OrbitalPlanetData {
  id: string;
  name: string;
  color: string;
  orbitDays: number;
  dayHours: number;
  distanceAU: number;
  lightMinutes: number;
  moons: number;
  orbitalSpeedKmS: number;
}

export const ORBITAL_DATA: OrbitalPlanetData[] = [
  { id: 'mercury', name: 'Mercury', color: '#FF8A65', orbitDays: 88, dayHours: 1408, distanceAU: 0.39, lightMinutes: 3.2, moons: 0, orbitalSpeedKmS: 47.4 },
  { id: 'venus', name: 'Venus', color: '#FFD54F', orbitDays: 225, dayHours: 5832, distanceAU: 0.72, lightMinutes: 6.0, moons: 0, orbitalSpeedKmS: 35.0 },
  { id: 'earth', name: 'Earth', color: '#4FC3F7', orbitDays: 365.25, dayHours: 24, distanceAU: 1.0, lightMinutes: 8.3, moons: 1, orbitalSpeedKmS: 29.8 },
  { id: 'mars', name: 'Mars', color: '#E57373', orbitDays: 687, dayHours: 24.6, distanceAU: 1.52, lightMinutes: 12.6, moons: 2, orbitalSpeedKmS: 24.1 },
  { id: 'jupiter', name: 'Jupiter', color: '#D4A373', orbitDays: 4333, dayHours: 9.9, distanceAU: 5.2, lightMinutes: 43.2, moons: 95, orbitalSpeedKmS: 13.1 },
  { id: 'saturn', name: 'Saturn', color: '#E9C46A', orbitDays: 10759, dayHours: 10.7, distanceAU: 9.54, lightMinutes: 79.3, moons: 146, orbitalSpeedKmS: 9.7 },
  { id: 'uranus', name: 'Uranus', color: '#4EA8DE', orbitDays: 30687, dayHours: 17.2, distanceAU: 19.2, lightMinutes: 159.6, moons: 28, orbitalSpeedKmS: 6.8 },
  { id: 'neptune', name: 'Neptune', color: '#5390D9', orbitDays: 60190, dayHours: 16.1, distanceAU: 30.06, lightMinutes: 250.0, moons: 16, orbitalSpeedKmS: 5.4 },
  { id: 'pluto', name: 'Pluto', color: '#CBD5E1', orbitDays: 90560, dayHours: 153.3, distanceAU: 39.48, lightMinutes: 328.0, moons: 5, orbitalSpeedKmS: 4.7 },
];

export interface OrbitalChallenge {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export const ORBITAL_CHALLENGES: OrbitalChallenge[] = [
  {
    id: 'orb-1',
    question: 'Which planet zips around the Sun at the fastest orbital speed (47.4 km/s)?',
    options: ['Mercury', 'Earth', 'Mars', 'Neptune'],
    correctAnswer: 'Mercury',
    explanation: 'Closer planets feel stronger solar gravity and must orbit much faster.',
  },
  {
    id: 'orb-2',
    question: 'About how long does sunlight take to travel from the Sun to Earth?',
    options: ['3 seconds', '8.3 minutes', '43 minutes', '4 hours'],
    correctAnswer: '8.3 minutes',
    explanation: 'Even at the speed of light, 150 million km takes about 8 minutes and 20 seconds!',
  },
  {
    id: 'orb-3',
    question: 'Which planet has the shortest day (spins completely in just 9.9 hours)?',
    options: ['Mercury', 'Venus', 'Earth', 'Jupiter'],
    correctAnswer: 'Jupiter',
    explanation: 'Jupiter is the largest planet yet spins faster than any other world.',
  },
  {
    id: 'orb-4',
    question: 'Which planet has the most known moons (146)?',
    options: ['Mars', 'Jupiter', 'Saturn', 'Uranus'],
    correctAnswer: 'Saturn',
    explanation: 'Saturn edges out Jupiter with 146 confirmed moons orbiting its rings.',
  },
  {
    id: 'orb-5',
    question: 'If you are 10 years old on Earth, roughly how old are you on Mars?',
    options: ['5 years', '10 years', '20 years', '41 years'],
    correctAnswer: '5 years',
    explanation: 'A Mars year is 687 Earth days, almost twice as long as an Earth year.',
  },
  {
    id: 'orb-6',
    question: 'Roughly how long does sunlight take to reach Neptune?',
    options: ['8 minutes', '43 minutes', '4.2 hours', '24 hours'],
    correctAnswer: '4.2 hours',
    explanation: 'Neptune orbits 30 times farther from the Sun than Earth (250 light-minutes).',
  },
];

export function computePlanetAge(earthYears: number, orbitDays: number): number {
  if (orbitDays <= 0 || earthYears <= 0) return 0;
  return Number(((earthYears * 365.25) / orbitDays).toFixed(2));
}

export function computeLightTravelLabel(lightMinutes: number): string {
  if (lightMinutes < 60) {
    return `${lightMinutes.toFixed(1)} min`;
  }
  const hrs = lightMinutes / 60;
  return `${hrs.toFixed(1)} hrs`;
}

export type AtmosphereGas = 'nitrogen' | 'oxygen' | 'co2' | 'hydrogen' | 'helium' | 'methane';

export interface BuildPlanetConfig {
  distanceAU: number;
  gravityG: number;
  gases: AtmosphereGas[];
  oceanPct: number;
}

export interface PlanetMission {
  id: 'habitable' | 'gas-giant' | 'ice-giant' | 'hot-greenhouse';
  title: string;
  goal: string;
  hint: string;
}

export const PLANET_MISSIONS: PlanetMission[] = [
  {
    id: 'habitable',
    title: 'Goldilocks World',
    goal: 'Build a life-friendly ocean planet like Earth.',
    hint: 'Try 1.0 AU, 1.0g gravity, Nitrogen + Oxygen air, and 70% oceans.',
  },
  {
    id: 'gas-giant',
    title: 'Mighty Gas Giant',
    goal: 'Craft a massive banded giant like Jupiter.',
    hint: 'Try 5.2 AU, high gravity (2.4g), Hydrogen + Helium, 0% oceans.',
  },
  {
    id: 'ice-giant',
    title: 'Frozen Ice Giant',
    goal: 'Design a deep-blue outer world like Neptune.',
    hint: 'Try 20 AU or farther, Hydrogen + Methane, low ocean water.',
  },
  {
    id: 'hot-greenhouse',
    title: 'Runaway Greenhouse',
    goal: 'Create a scorching cloud-wrapped world like Venus.',
    hint: 'Try 0.7 AU, 0.9g gravity, heavy CO2 gas, 0% oceans.',
  },
];

export interface BuiltPlanetResult {
  classification: string;
  emoji: string;
  color: string;
  nickname: string;
  habitable: boolean;
  habitabilityScore: number;
  realWorldMatch: string;
  explanation: string;
  matchedMissionIds: PlanetMission['id'][];
}

export function evaluateBuiltPlanet(config: BuildPlanetConfig): BuiltPlanetResult {
  const { distanceAU, gravityG, gases, oceanPct } = config;
  const has = (g: AtmosphereGas) => gases.includes(g);
  const matchedMissionIds: PlanetMission['id'][] = [];

  if (distanceAU >= 0.8 && distanceAU <= 1.3 && gravityG >= 0.7 && gravityG <= 1.4 && has('nitrogen') && has('oxygen') && oceanPct >= 40 && oceanPct <= 85) {
    matchedMissionIds.push('habitable');
  }
  if (distanceAU >= 3.0 && gravityG >= 1.8 && has('hydrogen') && has('helium') && oceanPct <= 10) {
    matchedMissionIds.push('gas-giant');
  }
  if (distanceAU >= 12 && (has('methane') || has('hydrogen')) && oceanPct <= 25) {
    matchedMissionIds.push('ice-giant');
  }
  if (distanceAU <= 0.9 && has('co2') && gravityG >= 0.6 && gravityG <= 1.3 && oceanPct <= 10) {
    matchedMissionIds.push('hot-greenhouse');
  }

  let score = 0;
  if (distanceAU >= 0.8 && distanceAU <= 1.35) score += 30;
  else if (distanceAU >= 0.6 && distanceAU <= 1.6) score += 12;
  if (gravityG >= 0.7 && gravityG <= 1.4) score += 20;
  if (has('nitrogen')) score += 15;
  if (has('oxygen')) score += 20;
  if (oceanPct >= 40 && oceanPct <= 85) score += 15;
  if (has('co2') && distanceAU <= 0.9) score -= 25;
  if (has('hydrogen') && gravityG >= 1.8) score -= 20;
  score = Math.max(0, Math.min(100, score));

  if (matchedMissionIds.includes('habitable')) {
    return {
      classification: 'Habitable Ocean World',
      emoji: '🌍',
      color: '#38BDF8',
      nickname: 'Goldilocks Paradise',
      habitable: true,
      habitabilityScore: score,
      realWorldMatch: 'Earth',
      explanation: 'Just right! Liquid water, breathable Nitrogen + Oxygen air, and balanced gravity can support life.',
      matchedMissionIds,
    };
  }
  if (matchedMissionIds.includes('gas-giant')) {
    return {
      classification: 'Gas Giant',
      emoji: '🟠',
      color: '#D4A373',
      nickname: 'Storm Titan',
      habitable: false,
      habitabilityScore: score,
      realWorldMatch: 'Jupiter / Saturn',
      explanation: 'Strong gravity holds giant swirling clouds of Hydrogen and Helium far from the Sun.',
      matchedMissionIds,
    };
  }
  if (matchedMissionIds.includes('ice-giant')) {
    return {
      classification: 'Ice Giant',
      emoji: '🔵',
      color: '#4EA8DE',
      nickname: 'Frost Voyager',
      habitable: false,
      habitabilityScore: score,
      realWorldMatch: 'Uranus / Neptune',
      explanation: 'Far from the Sun, methane absorbs red light and creates a frigid blue ice-rich world.',
      matchedMissionIds,
    };
  }
  if (matchedMissionIds.includes('hot-greenhouse')) {
    return {
      classification: 'Hot Greenhouse World',
      emoji: '🔥',
      color: '#FB923C',
      nickname: 'Cloud Furnace',
      habitable: false,
      habitabilityScore: score,
      realWorldMatch: 'Venus',
      explanation: 'Close sunlight plus thick Carbon Dioxide traps intense heat like a giant planetary blanket.',
      matchedMissionIds,
    };
  }
  if (distanceAU <= 0.55) {
    return {
      classification: 'Scorched Rocky World',
      emoji: '🪨',
      color: '#FF8A65',
      nickname: 'Sun-Baked Crater Sphere',
      habitable: false,
      habitabilityScore: score,
      realWorldMatch: 'Mercury',
      explanation: 'Too close to the Sun for stable oceans! Move farther out to around 1.0 AU for mild weather.',
      matchedMissionIds,
    };
  }
  return {
    classification: 'Custom Exoplanet',
    emoji: '🪐',
    color: '#A78BFA',
    nickname: 'Mystery Explorer World',
    habitable: score >= 80,
    habitabilityScore: score,
    realWorldMatch: 'Mars / Exoplanet',
    explanation: 'Unique mix! Adjust distance, gravity, gases, and oceans to unlock all 4 discovery missions.',
    matchedMissionIds,
  };
}

export interface SkyPlanetPosition {
  id: string;
  name: string;
  color: string;
  elongationDeg: number;
  signedDeltaDeg: number;
  visibility: 'Evening Sky (West)' | 'Morning Sky (East)' | 'All Night (Opposition!)' | 'Near Sun (Hard to See)';
  tip: string;
  domeX: number;
  domeY: number;
}

interface OrbitalElements {
  id: string;
  name: string;
  color: string;
  a: number;
  l0: number;
  n: number;
}

const SKY_ELEMENTS: OrbitalElements[] = [
  { id: 'mercury', name: 'Mercury', color: '#FF8A65', a: 0.387, l0: 252.25, n: 4.09233445 },
  { id: 'venus', name: 'Venus', color: '#FFD54F', a: 0.723, l0: 181.98, n: 1.60213034 },
  { id: 'mars', name: 'Mars', color: '#E57373', a: 1.524, l0: 355.45, n: 0.52403295 },
  { id: 'jupiter', name: 'Jupiter', color: '#D4A373', a: 5.203, l0: 34.4, n: 0.08309121 },
  { id: 'saturn', name: 'Saturn', color: '#E9C46A', a: 9.537, l0: 49.94, n: 0.03345965 },
];

const EARTH_ELEMENTS = { a: 1.0, l0: 100.46, n: 0.98560911 };

function degToRad(d: number): number {
  return (d * Math.PI) / 180;
}

function normDeg(d: number): number {
  return ((d % 360) + 360) % 360;
}

function wrap180(d: number): number {
  let w = normDeg(d);
  if (w > 180) w -= 360;
  return w;
}

export function calculateNightSkyPositions(date: Date = new Date()): SkyPlanetPosition[] {
  const daysSinceJ2000 = (date.getTime() - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000;
  const earthLon = degToRad(normDeg(EARTH_ELEMENTS.l0 + EARTH_ELEMENTS.n * daysSinceJ2000));
  const ex = EARTH_ELEMENTS.a * Math.cos(earthLon);
  const ey = EARTH_ELEMENTS.a * Math.sin(earthLon);

  const sunLonDeg = (Math.atan2(-ey, -ex) * 180) / Math.PI;

  return SKY_ELEMENTS.map((p) => {
    const lon = degToRad(normDeg(p.l0 + p.n * daysSinceJ2000));
    const px = p.a * Math.cos(lon);
    const py = p.a * Math.sin(lon);
    const planetLonDeg = (Math.atan2(py - ey, px - ex) * 180) / Math.PI;

    const signedDeltaDeg = Number(wrap180(planetLonDeg - sunLonDeg).toFixed(1));
    const elongationDeg = Number(Math.abs(signedDeltaDeg).toFixed(1));

    let visibility: SkyPlanetPosition['visibility'];
    let tip: string;

    if (elongationDeg < 18) {
      visibility = 'Near Sun (Hard to See)';
      tip = `${p.name} sits close to the Sun right now. Check a different month to spot it clearly.`;
    } else if (elongationDeg >= 135) {
      visibility = 'All Night (Opposition!)';
      tip = `Prime viewing! Look high in the southern sky around midnight to spot ${p.name}.`;
    } else if (signedDeltaDeg > 0) {
      visibility = 'Evening Sky (West)';
      tip = `Look toward the western horizon shortly after sunset for ${p.name}.`;
    } else {
      visibility = 'Morning Sky (East)';
      tip = `Early riser alert! Look east before sunrise to spot ${p.name}.`;
    }

    // Map signed elongation (-180..180) across sky dome West (0.1) -> South (0.5) -> East (0.9)
    const domeX = Number(Math.max(0.08, Math.min(0.92, 0.5 - (signedDeltaDeg / 180) * 0.4)).toFixed(3));
    const arcHeight = Math.sin((elongationDeg / 180) * Math.PI * 0.85);
    const domeY = Number(Math.max(0.16, Math.min(0.84, 0.82 - arcHeight * 0.58)).toFixed(3));

    return {
      id: p.id,
      name: p.name,
      color: p.color,
      elongationDeg,
      signedDeltaDeg,
      visibility,
      tip,
      domeX,
      domeY,
    };
  });
}
