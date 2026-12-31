export const Levels = [1, 2, 3, 4] as const;

export const TOTAL_PLANETS = 10;
export const TOTAL_ANATOMY_WEEKS = 12;
export const TOTAL_CHEMISTRY_LEVELS = 4;

export interface LastActivity {
  screen: string;
  params?: Record<string, unknown>;
  label: string;
}

export interface QuizRecord {
  subject: 'astronomy' | 'anatomy' | 'chemistry';
  topic?: string;
  score: number;
  total: number;
  starsEarned: number;
  date: string;
}

export interface ProgressSnapshot {
  exploredPlanets: string[];
  planetStars: Record<string, number>;
  completedAnatomyWeeks: number[];
  anatomyStars: Record<number, number>;
  levelStars: Record<string, number>;
  quizHistory: QuizRecord[];
  streakDays: number;
  lastActiveDate: string | null;
  lastActivity: LastActivity | null;
  planetViewMode: '2d' | '3d';
}

export function createDefaultProgress(): ProgressSnapshot {
  return {
    exploredPlanets: [],
    planetStars: {},
    completedAnatomyWeeks: [],
    anatomyStars: {},
    levelStars: {},
    quizHistory: [],
    streakDays: 0,
    lastActiveDate: null,
    lastActivity: null,
    planetViewMode: '2d',
  };
}

export function formatIsoDate(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function dayDifference(fromIso: string, toIso: string): number {
  const [fy, fm, fd] = fromIso.split('-').map(Number);
  const [ty, tm, td] = toIso.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86400000);
}

export function updateStreakForDate(
  snapshot: ProgressSnapshot,
  todayIso: string = formatIsoDate()
): Pick<ProgressSnapshot, 'streakDays' | 'lastActiveDate'> {
  if (!snapshot.lastActiveDate) {
    return { streakDays: 1, lastActiveDate: todayIso };
  }
  const diff = dayDifference(snapshot.lastActiveDate, todayIso);
  if (diff <= 0) {
    return {
      streakDays: Math.max(1, snapshot.streakDays),
      lastActiveDate: snapshot.lastActiveDate,
    };
  }
  if (diff === 1) {
    return {
      streakDays: snapshot.streakDays + 1,
      lastActiveDate: todayIso,
    };
  }
  return { streakDays: 1, lastActiveDate: todayIso };
}

export function clampStars(stars: number): number {
  return Math.max(0, Math.min(3, Math.round(stars)));
}

export function calculateQuizStars(score: number, total: number): number {
  if (total <= 0 || score <= 0) return 0;
  const ratio = score / total;
  if (ratio >= 0.9) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

export function applyPlanetExplored(
  snapshot: ProgressSnapshot,
  planetId: string,
  minStars: number = 1,
  todayIso: string = formatIsoDate()
): ProgressSnapshot {
  const exploredPlanets = snapshot.exploredPlanets.includes(planetId)
    ? snapshot.exploredPlanets
    : [...snapshot.exploredPlanets, planetId];

  const existingStars = snapshot.planetStars[planetId] ?? 0;
  const nextStars = Math.max(existingStars, clampStars(minStars));
  const streak = updateStreakForDate(snapshot, todayIso);

  return {
    ...snapshot,
    ...streak,
    exploredPlanets,
    planetStars: {
      ...snapshot.planetStars,
      [planetId]: nextStars,
    },
  };
}

export function applyAnatomyWeekProgress(
  snapshot: ProgressSnapshot,
  week: number,
  stars: number,
  todayIso: string = formatIsoDate()
): ProgressSnapshot {
  const clamped = clampStars(stars);
  const completedAnatomyWeeks =
    clamped > 0 && !snapshot.completedAnatomyWeeks.includes(week)
      ? [...snapshot.completedAnatomyWeeks, week].sort((a, b) => a - b)
      : snapshot.completedAnatomyWeeks;

  const existingStars = snapshot.anatomyStars[week] ?? 0;
  const streak = updateStreakForDate(snapshot, todayIso);

  return {
    ...snapshot,
    ...streak,
    completedAnatomyWeeks,
    anatomyStars: {
      ...snapshot.anatomyStars,
      [week]: Math.max(existingStars, clamped),
    },
  };
}

export function applyLevelProgress(
  snapshot: ProgressSnapshot,
  levelKey: string,
  stars: number,
  todayIso: string = formatIsoDate()
): ProgressSnapshot {
  const clamped = clampStars(stars);
  const existing = snapshot.levelStars[levelKey] ?? 0;
  const streak = updateStreakForDate(snapshot, todayIso);

  return {
    ...snapshot,
    ...streak,
    levelStars: {
      ...snapshot.levelStars,
      [levelKey]: Math.max(existing, clamped),
    },
  };
}

export function applyQuizCompletion(
  snapshot: ProgressSnapshot,
  subject: QuizRecord['subject'],
  score: number,
  total: number,
  topic?: string,
  todayIso: string = formatIsoDate()
): ProgressSnapshot {
  const starsEarned = calculateQuizStars(score, total);
  const streak = updateStreakForDate(snapshot, todayIso);
  let next: ProgressSnapshot = {
    ...snapshot,
    ...streak,
    quizHistory: [
      { subject, topic, score, total, starsEarned, date: todayIso },
      ...snapshot.quizHistory,
    ].slice(0, 50),
  };

  if (subject === 'astronomy' && topic) {
    next = applyPlanetExplored(next, topic, starsEarned, todayIso);
  }
  return next;
}

export function getAstronomyStars(snapshot: ProgressSnapshot): number {
  const planetSum = Object.values(snapshot.planetStars).reduce((acc, v) => acc + v, 0);
  const levelSum = Object.entries(snapshot.levelStars)
    .filter(([k]) => k.startsWith('space-'))
    .reduce((acc, [, v]) => acc + v, 0);
  return planetSum + levelSum;
}

export function getAnatomyStars(snapshot: ProgressSnapshot): number {
  return Object.values(snapshot.anatomyStars).reduce((acc, v) => acc + v, 0);
}

export function getChemistryStars(snapshot: ProgressSnapshot): number {
  return Object.entries(snapshot.levelStars)
    .filter(([k]) => k.startsWith('chem-'))
    .reduce((acc, [, v]) => acc + v, 0);
}

export function getTotalStars(snapshot: ProgressSnapshot): number {
  return getAstronomyStars(snapshot) + getAnatomyStars(snapshot) + getChemistryStars(snapshot);
}

export interface SubjectSummary {
  completed: number;
  total: number;
  ratio: number;
  stars: number;
  maxStars: number;
}

export function getSubjectSummaries(snapshot: ProgressSnapshot): {
  astronomy: SubjectSummary;
  anatomy: SubjectSummary;
  chemistry: SubjectSummary;
} {
  const chemCompleted = Object.entries(snapshot.levelStars).filter(
    ([k, v]) => k.startsWith('chem-') && v > 0
  ).length;

  return {
    astronomy: {
      completed: snapshot.exploredPlanets.length,
      total: TOTAL_PLANETS,
      ratio: Math.min(1, snapshot.exploredPlanets.length / TOTAL_PLANETS),
      stars: getAstronomyStars(snapshot),
      maxStars: TOTAL_PLANETS * 3 + 12,
    },
    anatomy: {
      completed: snapshot.completedAnatomyWeeks.length,
      total: TOTAL_ANATOMY_WEEKS,
      ratio: Math.min(1, snapshot.completedAnatomyWeeks.length / TOTAL_ANATOMY_WEEKS),
      stars: getAnatomyStars(snapshot),
      maxStars: TOTAL_ANATOMY_WEEKS * 3,
    },
    chemistry: {
      completed: chemCompleted,
      total: TOTAL_CHEMISTRY_LEVELS,
      ratio: Math.min(1, chemCompleted / TOTAL_CHEMISTRY_LEVELS),
      stars: getChemistryStars(snapshot),
      maxStars: TOTAL_CHEMISTRY_LEVELS * 3,
    },
  };
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
}

export const PROGRESS_STORAGE_KEY = 'sols_science_hub_progress_v1';

const VALID_QUIZ_SUBJECTS: ReadonlySet<QuizRecord['subject']> = new Set([
  'astronomy',
  'anatomy',
  'chemistry',
]);

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function sanitizeProgressSnapshot(raw: unknown): ProgressSnapshot {
  const fallback = createDefaultProgress();
  if (!isPlainObject(raw)) return fallback;

  const exploredPlanets: string[] = [];
  if (Array.isArray(raw.exploredPlanets)) {
    const seen = new Set<string>();
    for (const item of raw.exploredPlanets) {
      if (typeof item === 'string' && item.trim().length > 0 && !seen.has(item)) {
        seen.add(item);
        exploredPlanets.push(item);
      }
    }
  }

  const planetStars: Record<string, number> = {};
  if (isPlainObject(raw.planetStars)) {
    for (const [key, value] of Object.entries(raw.planetStars)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        planetStars[key] = clampStars(value);
      }
    }
  }

  const completedAnatomyWeeks: number[] = [];
  if (Array.isArray(raw.completedAnatomyWeeks)) {
    const seen = new Set<number>();
    for (const item of raw.completedAnatomyWeeks) {
      if (typeof item === 'number' && Number.isInteger(item) && item > 0 && !seen.has(item)) {
        seen.add(item);
        completedAnatomyWeeks.push(item);
      }
    }
    completedAnatomyWeeks.sort((a, b) => a - b);
  }

  const anatomyStars: Record<number, number> = {};
  if (isPlainObject(raw.anatomyStars)) {
    for (const [key, value] of Object.entries(raw.anatomyStars)) {
      const week = Number(key);
      if (Number.isInteger(week) && week > 0 && typeof value === 'number' && Number.isFinite(value)) {
        anatomyStars[week] = clampStars(value);
      }
    }
  }

  const levelStars: Record<string, number> = {};
  if (isPlainObject(raw.levelStars)) {
    for (const [key, value] of Object.entries(raw.levelStars)) {
      if (typeof value === 'number' && Number.isFinite(value)) {
        levelStars[key] = clampStars(value);
      }
    }
  }

  const quizHistory: QuizRecord[] = [];
  if (Array.isArray(raw.quizHistory)) {
    for (const entry of raw.quizHistory) {
      if (quizHistory.length >= 50) break;
      if (!isPlainObject(entry)) continue;
      const subject = entry.subject as QuizRecord['subject'];
      if (!VALID_QUIZ_SUBJECTS.has(subject)) continue;
      if (typeof entry.score !== 'number' || !Number.isFinite(entry.score)) continue;
      if (typeof entry.total !== 'number' || !Number.isFinite(entry.total)) continue;
      if (typeof entry.date !== 'string') continue;
      const starsEarned =
        typeof entry.starsEarned === 'number' && Number.isFinite(entry.starsEarned)
          ? clampStars(entry.starsEarned)
          : 0;
      const record: QuizRecord = {
        subject,
        score: Math.max(0, Math.round(entry.score)),
        total: Math.max(0, Math.round(entry.total)),
        starsEarned,
        date: entry.date,
      };
      if (typeof entry.topic === 'string') {
        record.topic = entry.topic;
      }
      quizHistory.push(record);
    }
  }

  const streakDays =
    typeof raw.streakDays === 'number' && Number.isFinite(raw.streakDays)
      ? Math.max(0, Math.floor(raw.streakDays))
      : 0;

  const lastActiveDate =
    typeof raw.lastActiveDate === 'string' && raw.lastActiveDate.length > 0
      ? raw.lastActiveDate
      : null;

  let lastActivity: LastActivity | null = null;
  if (
    isPlainObject(raw.lastActivity) &&
    typeof raw.lastActivity.screen === 'string' &&
    typeof raw.lastActivity.label === 'string'
  ) {
    lastActivity = {
      screen: raw.lastActivity.screen,
      label: raw.lastActivity.label,
    };
    if (isPlainObject(raw.lastActivity.params)) {
      lastActivity.params = raw.lastActivity.params;
    }
  }

  const planetViewMode: '2d' | '3d' = raw.planetViewMode === '3d' ? '3d' : '2d';

  return {
    exploredPlanets,
    planetStars,
    completedAnatomyWeeks,
    anatomyStars,
    levelStars,
    quizHistory,
    streakDays,
    lastActiveDate,
    lastActivity,
    planetViewMode,
  };
}

export function getProfileStorageKey(profileId: string): string {
  return `sols_science_hub_profile_${profileId}_v2`;
}

export function getDefaultStorage(): StorageLike | null {
  try {
    const g = globalThis as unknown as { localStorage?: StorageLike };
    if (g && g.localStorage && typeof g.localStorage.getItem === 'function') {
      return g.localStorage;
    }
  } catch {
    // Ignore restricted storage environments
  }
  return null;
}

export function loadProgressFromStorage(storage: StorageLike | null = getDefaultStorage()): ProgressSnapshot {
  const fallback = createDefaultProgress();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ProgressSnapshot>;
    return {
      ...fallback,
      ...parsed,
      exploredPlanets: Array.isArray(parsed.exploredPlanets) ? parsed.exploredPlanets : [],
      completedAnatomyWeeks: Array.isArray(parsed.completedAnatomyWeeks) ? parsed.completedAnatomyWeeks : [],
      planetStars: parsed.planetStars && typeof parsed.planetStars === 'object' ? parsed.planetStars : {},
      anatomyStars: parsed.anatomyStars && typeof parsed.anatomyStars === 'object' ? parsed.anatomyStars : {},
      levelStars: parsed.levelStars && typeof parsed.levelStars === 'object' ? parsed.levelStars : {},
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      planetViewMode: parsed.planetViewMode === '3d' ? '3d' : '2d',
    };
  } catch {
    return fallback;
  }
}

export function saveProgressToStorage(
  snapshot: ProgressSnapshot,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Ignore quota or private mode storage errors
  }
}

export function loadProfileProgressFromStorage(
  profileId: string,
  storage: StorageLike | null = getDefaultStorage()
): ProgressSnapshot {
  const fallback = createDefaultProgress();
  if (!storage || !profileId) return fallback;
  try {
    const raw = storage.getItem(getProfileStorageKey(profileId));
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    return sanitizeProgressSnapshot(parsed);
  } catch {
    return fallback;
  }
}

export function saveProfileProgressToStorage(
  profileId: string,
  snapshot: ProgressSnapshot,
  storage: StorageLike | null = getDefaultStorage()
): void {
  if (!storage || !profileId) return;
  try {
    storage.setItem(getProfileStorageKey(profileId), JSON.stringify(snapshot));
  } catch {
    // Ignore quota or private mode storage errors
  }
}
