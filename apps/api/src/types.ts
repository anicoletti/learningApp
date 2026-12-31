export type LeaderboardSubject = 'all' | 'astronomy' | 'anatomy' | 'chemistry';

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

export interface ProgressStats {
  astronomyStars: number;
  anatomyStars: number;
  chemistryStars: number;
  totalStars: number;
  streakDays: number;
}

export interface PublicProfile {
  id: string;
  name: string;
  avatar: string;
  color: string;
  hasPin: boolean;
  astronomyStars: number;
  anatomyStars: number;
  chemistryStars: number;
  totalStars: number;
  streakDays: number;
  createdAt: string;
  updatedAt: string;
}

export interface LeaderboardEntry {
  rank: number;
  profileId: string;
  name: string;
  avatar: string;
  color: string;
  subject: LeaderboardSubject;
  subjectStars: number;
  astronomyStars: number;
  anatomyStars: number;
  chemistryStars: number;
  totalStars: number;
  streakDays: number;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
const VALID_QUIZ_SUBJECTS = new Set(['astronomy', 'anatomy', 'chemistry']);
const VALID_LEADERBOARD_SUBJECTS = new Set<LeaderboardSubject>([
  'all',
  'astronomy',
  'anatomy',
  'chemistry',
]);

export function parseLeaderboardSubject(raw: string | null | undefined): LeaderboardSubject {
  if (typeof raw === 'string' && VALID_LEADERBOARD_SUBJECTS.has(raw as LeaderboardSubject)) {
    return raw as LeaderboardSubject;
  }
  return 'all';
}

export function clampStars(stars: unknown): number {
  const num = Number(stars);
  if (!Number.isFinite(num)) {
    return 0;
  }
  return Math.max(0, Math.min(3, Math.round(num)));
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

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function sanitizeStringArray(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    if (result.length >= maxItems) {
      break;
    }
    if (typeof item !== 'string') {
      continue;
    }
    const trimmed = item.trim();
    if (trimmed.length === 0 || trimmed.length > maxLen || seen.has(trimmed)) {
      continue;
    }
    seen.add(trimmed);
    result.push(trimmed);
  }
  return result;
}

function sanitizeNumberArray(value: unknown, maxItems: number): number[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const seen = new Set<number>();
  for (const item of value) {
    if (seen.size >= maxItems) {
      break;
    }
    const num = Number(item);
    if (!Number.isInteger(num) || num <= 0 || num > 1000) {
      continue;
    }
    seen.add(num);
  }
  return Array.from(seen).sort((a, b) => a - b);
}

function sanitizeStarRecord(value: unknown, maxEntries: number, maxKeyLen: number): Record<string, number> {
  if (!isPlainObject(value)) {
    return {};
  }
  const result: Record<string, number> = {};
  let count = 0;
  for (const [key, rawStars] of Object.entries(value)) {
    if (count >= maxEntries) {
      break;
    }
    if (!key || key.length > maxKeyLen || FORBIDDEN_KEYS.has(key)) {
      continue;
    }
    result[key] = clampStars(rawStars);
    count += 1;
  }
  return result;
}

function sanitizeAnatomyStars(value: unknown, maxEntries: number): Record<number, number> {
  if (!isPlainObject(value)) {
    return {};
  }
  const result: Record<number, number> = {};
  let count = 0;
  for (const [key, rawStars] of Object.entries(value)) {
    if (count >= maxEntries) {
      break;
    }
    if (FORBIDDEN_KEYS.has(key)) {
      continue;
    }
    const week = Number(key);
    if (!Number.isInteger(week) || week <= 0 || week > 1000) {
      continue;
    }
    result[week] = clampStars(rawStars);
    count += 1;
  }
  return result;
}

function sanitizeQuizHistory(value: unknown): QuizRecord[] {
  if (!Array.isArray(value)) {
    return [];
  }
  const result: QuizRecord[] = [];
  for (const item of value) {
    if (result.length >= 50) {
      break;
    }
    if (!isPlainObject(item)) {
      continue;
    }
    if (typeof item.subject !== 'string' || !VALID_QUIZ_SUBJECTS.has(item.subject)) {
      continue;
    }
    const score = Number(item.score);
    const total = Number(item.total);
    if (!Number.isFinite(score) || !Number.isFinite(total) || total < 0 || score < 0) {
      continue;
    }
    const date = typeof item.date === 'string' && item.date.length <= 32 ? item.date : '';
    const record: QuizRecord = {
      subject: item.subject as QuizRecord['subject'],
      score: Math.floor(score),
      total: Math.floor(total),
      starsEarned: clampStars(item.starsEarned),
      date,
    };
    if (typeof item.topic === 'string' && item.topic.length > 0 && item.topic.length <= 64) {
      record.topic = item.topic;
    }
    result.push(record);
  }
  return result;
}

function sanitizeLastActivity(value: unknown): LastActivity | null {
  if (!isPlainObject(value)) {
    return null;
  }
  if (typeof value.screen !== 'string' || typeof value.label !== 'string') {
    return null;
  }
  const screen = value.screen.trim().slice(0, 128);
  const label = value.label.trim().slice(0, 128);
  if (!screen || !label) {
    return null;
  }
  const activity: LastActivity = { screen, label };
  if (isPlainObject(value.params)) {
    const safeParams: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value.params)) {
      if (FORBIDDEN_KEYS.has(k) || k.length > 64) {
        continue;
      }
      if (
        typeof v === 'string' ||
        typeof v === 'number' ||
        typeof v === 'boolean' ||
        v === null
      ) {
        safeParams[k] = typeof v === 'string' ? v.slice(0, 128) : v;
      }
    }
    activity.params = safeParams;
  }
  return activity;
}

export function sanitizeProgressSnapshot(raw: unknown): ProgressSnapshot {
  if (!isPlainObject(raw)) {
    return createDefaultProgress();
  }
  const streakNum = Number(raw.streakDays);
  const streakDays = Number.isFinite(streakNum) ? Math.max(0, Math.floor(streakNum)) : 0;
  const lastActiveDate =
    typeof raw.lastActiveDate === 'string' && raw.lastActiveDate.trim().length > 0 && raw.lastActiveDate.length <= 32
      ? raw.lastActiveDate.trim()
      : null;

  return {
    exploredPlanets: sanitizeStringArray(raw.exploredPlanets, 200, 64),
    planetStars: sanitizeStarRecord(raw.planetStars, 200, 64),
    completedAnatomyWeeks: sanitizeNumberArray(raw.completedAnatomyWeeks, 200),
    anatomyStars: sanitizeAnatomyStars(raw.anatomyStars, 200),
    levelStars: sanitizeStarRecord(raw.levelStars, 500, 96),
    quizHistory: sanitizeQuizHistory(raw.quizHistory),
    streakDays,
    lastActiveDate,
    lastActivity: sanitizeLastActivity(raw.lastActivity),
    planetViewMode: raw.planetViewMode === '3d' ? '3d' : '2d',
  };
}

export function computeProgressStats(snapshot: ProgressSnapshot): ProgressStats {
  const planetSum = Object.values(snapshot.planetStars).reduce((acc, v) => acc + clampStars(v), 0);
  const spaceLevelSum = Object.entries(snapshot.levelStars)
    .filter(([key]) => key.startsWith('space-'))
    .reduce((acc, [, v]) => acc + clampStars(v), 0);
  const astronomyStars = planetSum + spaceLevelSum;

  const anatomyStars = Object.values(snapshot.anatomyStars).reduce((acc, v) => acc + clampStars(v), 0);

  const chemistryStars = Object.entries(snapshot.levelStars)
    .filter(([key]) => key.startsWith('chem-'))
    .reduce((acc, [, v]) => acc + clampStars(v), 0);

  const totalStars = astronomyStars + anatomyStars + chemistryStars;
  const streakNum = Number(snapshot.streakDays);
  const streakDays = Number.isFinite(streakNum) ? Math.max(0, Math.floor(streakNum)) : 0;

  return {
    astronomyStars,
    anatomyStars,
    chemistryStars,
    totalStars,
    streakDays,
  };
}

export function sortLeaderboardEntries(
  items: Array<Omit<LeaderboardEntry, 'rank'>>
): LeaderboardEntry[] {
  const sorted = [...items].sort((a, b) => {
    if (b.subjectStars !== a.subjectStars) {
      return b.subjectStars - a.subjectStars;
    }
    if (b.totalStars !== a.totalStars) {
      return b.totalStars - a.totalStars;
    }
    if (b.streakDays !== a.streakDays) {
      return b.streakDays - a.streakDays;
    }
    return a.name.toLowerCase().localeCompare(b.name.toLowerCase());
  });

  let currentRank = 0;
  let prevSubjectStars: number | null = null;

  return sorted.map((entry, index) => {
    if (prevSubjectStars === null || entry.subjectStars !== prevSubjectStars) {
      currentRank = index + 1;
      prevSubjectStars = entry.subjectStars;
    }
    return {
      rank: currentRank,
      ...entry,
    };
  });
}
