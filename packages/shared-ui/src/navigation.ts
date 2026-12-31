export type ScreenName =
  | 'Home'
  | 'SpaceHub'
  | 'Level1'
  | 'Level1Game'
  | 'Level2FunFacts'
  | 'Level3OrbitalMechanics'
  | 'Level4BuildPlanet'
  | 'NightSkyView'
  | 'Quiz'
  | 'PlanetDetail'
  | 'SolarSystem3D'
  | 'SolarSystem2D'
  | 'AnatomyHub'
  | 'AnatomyWeek1'
  | 'AnatomyWeek2'
  | 'AnatomyWeek'
  | 'AnatomyArcade'
  | 'AnatomyTissueDefense'
  | 'AnatomySkeletonAssembly'
  | 'AnatomySystemOperator'
  | 'AnatomyActionPotential'
  | 'ChemistryHub'
  | 'ChemistryLevel1'
  | 'ChemistryLevel2'
  | 'ChemistryLevel3'
  | 'ChemistryLevel4'
  | 'ProfilePicker'
  | 'Leaderboard'
  | 'ProfileManager';

export type RouteParams = Record<string, unknown>;

export interface NavEntry {
  screen: ScreenName;
  params: RouteParams;
}

export interface NavState {
  current: NavEntry;
  history: NavEntry[];
}

export interface ScreenMeta {
  title: string;
  shortLabel: string;
  accent: string;
  hub?: ScreenName;
}

export const SCREEN_META: Record<ScreenName, ScreenMeta> = {
  Home: { title: "Sol's Science Hub", shortLabel: 'Home', accent: '#FBBF24' },
  SpaceHub: { title: 'Astronomy Hub', shortLabel: 'Astronomy Hub', accent: '#38BDF8', hub: 'Home' },
  Level1: { title: 'Level 1: Meet the Neighbors', shortLabel: 'Orbit Map', accent: '#38BDF8', hub: 'SpaceHub' },
  Level1Game: { title: 'Orbit Assembly', shortLabel: 'Orbit Game', accent: '#A78BFA', hub: 'SpaceHub' },
  Level2FunFacts: { title: 'Level 2: Fun Facts', shortLabel: 'Fun Facts', accent: '#38BDF8', hub: 'SpaceHub' },
  Level3OrbitalMechanics: { title: 'Level 3: Orbital Speed & Time', shortLabel: 'Orbital Speed', accent: '#38BDF8', hub: 'SpaceHub' },
  Level4BuildPlanet: { title: 'Level 4: Build a Planet', shortLabel: 'Build Planet', accent: '#38BDF8', hub: 'SpaceHub' },
  NightSkyView: { title: 'Tonight in the Sky', shortLabel: 'Night Sky', accent: '#38BDF8', hub: 'SpaceHub' },
  Quiz: { title: 'Solar System Quiz', shortLabel: 'Quiz', accent: '#FBBF24', hub: 'SpaceHub' },
  PlanetDetail: { title: 'Planet Explorer', shortLabel: 'Planet', accent: '#38BDF8', hub: 'SpaceHub' },
  SolarSystem3D: { title: '3D Solar System', shortLabel: '3D Space', accent: '#38BDF8', hub: 'SpaceHub' },
  SolarSystem2D: { title: '2D Solar System', shortLabel: '2D Space', accent: '#38BDF8', hub: 'SpaceHub' },
  AnatomyHub: { title: 'Human Anatomy', shortLabel: 'Anatomy Hub', accent: '#FF6B6B', hub: 'Home' },
  AnatomyWeek1: { title: 'Week 1: Four Types of Tissue', shortLabel: 'Week 1', accent: '#FF6B6B', hub: 'AnatomyHub' },
  AnatomyWeek2: { title: 'Week 2: Axial Skeleton', shortLabel: 'Week 2', accent: '#FF6B6B', hub: 'AnatomyHub' },
  AnatomyWeek: { title: 'Human Anatomy Lesson', shortLabel: 'Lesson', accent: '#FF6B6B', hub: 'AnatomyHub' },
  AnatomyArcade: { title: 'Anatomy 2D Arcade', shortLabel: '2D Arcade', accent: '#FF6B6B', hub: 'AnatomyHub' },
  AnatomyTissueDefense: { title: 'Tissue Defense (2D)', shortLabel: 'Tissue Defense', accent: '#FF6B6B', hub: 'AnatomyHub' },
  AnatomySkeletonAssembly: { title: 'Skeleton Assembly (2D)', shortLabel: 'Skeleton Assembly', accent: '#FF6B6B', hub: 'AnatomyHub' },
  AnatomySystemOperator: { title: 'System Operator (2D)', shortLabel: 'System Operator', accent: '#FF6B6B', hub: 'AnatomyHub' },
  AnatomyActionPotential: { title: 'Action Potential (2D)', shortLabel: 'Action Potential', accent: '#FF6B6B', hub: 'AnatomyHub' },
  ChemistryHub: { title: 'Periodic Table & Chemistry', shortLabel: 'Chemistry Hub', accent: '#34D399', hub: 'Home' },
  ChemistryLevel1: { title: 'Level 1: Element Spelling', shortLabel: 'Level 1', accent: '#34D399', hub: 'ChemistryHub' },
  ChemistryLevel2: { title: 'Level 2: Element Families', shortLabel: 'Level 2', accent: '#34D399', hub: 'ChemistryHub' },
  ChemistryLevel3: { title: 'Level 3: Atom Builder', shortLabel: 'Level 3', accent: '#34D399', hub: 'ChemistryHub' },
  ChemistryLevel4: { title: 'Level 4: Chemistry Lab', shortLabel: 'Level 4', accent: '#34D399', hub: 'ChemistryHub' },
  ProfilePicker: { title: "Who's Exploring?", shortLabel: 'Profiles', accent: '#FBBF24', hub: 'Home' },
  Leaderboard: { title: 'Family Leaderboard', shortLabel: 'Leaderboard', accent: '#FBBF24', hub: 'Home' },
  ProfileManager: { title: 'Parent Manager', shortLabel: 'Manage Users', accent: '#A78BFA', hub: 'Home' },
};

const HUB_SCREENS: ReadonlySet<ScreenName> = new Set(['Home', 'SpaceHub', 'AnatomyHub', 'ChemistryHub']);

export function createInitialNavState(
  initialScreen: ScreenName = 'Home',
  params: RouteParams = {}
): NavState {
  return {
    current: { screen: initialScreen, params },
    history: [],
  };
}

/**
 * Navigates to a screen while preventing circular history loops:
 * - Navigating to Home clears history completely.
 * - Navigating to an already-visited screen unwinds back to that entry.
 * - Navigating to a Hub (SpaceHub / AnatomyHub) resets history to [Home].
 */
export function pushRoute(
  state: NavState,
  screen: ScreenName,
  params: RouteParams = {}
): NavState {
  if (screen === 'Home') {
    return createInitialNavState('Home', params);
  }

  if (state.current.screen === screen && JSON.stringify(state.current.params) === JSON.stringify(params)) {
    return state;
  }

  if (HUB_SCREENS.has(screen)) {
    return {
      current: { screen, params },
      history: [{ screen: 'Home', params: {} }],
    };
  }

  const existingIndex = state.history.findIndex(
    (entry) => entry.screen === screen && JSON.stringify(entry.params) === JSON.stringify(params)
  );
  if (existingIndex !== -1) {
    return {
      current: { screen, params },
      history: state.history.slice(0, existingIndex),
    };
  }

  return {
    current: { screen, params },
    history: [...state.history, state.current],
  };
}

export function popRoute(state: NavState): NavState {
  if (state.history.length === 0) {
    if (state.current.screen === 'Home') {
      return state;
    }
    return createInitialNavState('Home');
  }

  const previous = state.history[state.history.length - 1];
  return {
    current: previous,
    history: state.history.slice(0, -1),
  };
}

export function replaceRoute(
  state: NavState,
  screen: ScreenName,
  params: RouteParams = {}
): NavState {
  if (screen === 'Home') {
    return createInitialNavState('Home', params);
  }
  return {
    current: { screen, params },
    history: state.history,
  };
}

export function canGoBack(state: NavState): boolean {
  return state.current.screen !== 'Home';
}

export function getScreenMeta(screen: ScreenName, params?: RouteParams): ScreenMeta {
  const base = SCREEN_META[screen] ?? SCREEN_META.Home;
  if (screen === 'AnatomyWeek' && params && typeof params.week === 'number') {
    return {
      ...base,
      title: `Week ${params.week}: Anatomy`,
      shortLabel: `Week ${params.week}`,
    };
  }
  if (screen === 'AnatomyArcade' && params && typeof params.week === 'number') {
    return {
      ...base,
      title: `Week ${params.week}: 2D Arcade`,
      shortLabel: `Week ${params.week} Arcade`,
    };
  }
  return base;
}

export function getBackLabel(state: NavState): string {
  if (state.history.length > 0) {
    const prev = state.history[state.history.length - 1];
    return getScreenMeta(prev.screen, prev.params).shortLabel;
  }
  const meta = getScreenMeta(state.current.screen, state.current.params);
  if (meta.hub) {
    return SCREEN_META[meta.hub].shortLabel;
  }
  return 'Home';
}
