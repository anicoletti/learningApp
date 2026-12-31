import { create } from 'zustand';
import {
  type ProgressSnapshot,
  type LastActivity,
  type QuizRecord,
  createDefaultProgress,
  sanitizeProgressSnapshot,
  loadProgressFromStorage,
  saveProgressToStorage,
  saveProfileProgressToStorage,
  applyPlanetExplored,
  applyAnatomyWeekProgress,
  applyLevelProgress,
  applyQuizCompletion,
} from './progress.ts';

export type ProgressSyncHandler = (profileId: string, snapshot: ProgressSnapshot) => void;

let syncHandler: ProgressSyncHandler | null = null;

export function registerProgressSyncHandler(handler: ProgressSyncHandler | null): void {
  syncHandler = handler;
}

export interface ProgressStore extends ProgressSnapshot {
  activeProfileId: string | null;
  setActiveProfile: (profileId: string | null, snapshot?: ProgressSnapshot) => void;
  hydrateProgress: (snapshot: ProgressSnapshot) => void;
  markPlanetExplored: (planetId: string, minStars?: number) => void;
  recordAnatomyWeek: (week: number, stars: number) => void;
  recordLevelComplete: (levelKey: string, stars: number) => void;
  recordQuizResult: (
    subject: QuizRecord['subject'],
    score: number,
    total: number,
    topic?: string
  ) => void;
  setLastActivity: (activity: LastActivity) => void;
  setPlanetViewMode: (mode: '2d' | '3d') => void;
  resetProgress: () => void;
}

function extractSnapshot(state: ProgressSnapshot): ProgressSnapshot {
  return {
    exploredPlanets: state.exploredPlanets,
    planetStars: state.planetStars,
    completedAnatomyWeeks: state.completedAnatomyWeeks,
    anatomyStars: state.anatomyStars,
    levelStars: state.levelStars,
    quizHistory: state.quizHistory,
    streakDays: state.streakDays,
    lastActiveDate: state.lastActiveDate,
    lastActivity: state.lastActivity,
    planetViewMode: state.planetViewMode,
  };
}

function persistAndSync(activeProfileId: string | null, next: ProgressSnapshot): void {
  if (activeProfileId) {
    saveProfileProgressToStorage(activeProfileId, next);
    if (syncHandler) {
      syncHandler(activeProfileId, next);
    }
  } else {
    saveProgressToStorage(next);
  }
}

const initialState = loadProgressFromStorage();

export const useProgressStore = create<ProgressStore>((set) => ({
  ...initialState,
  activeProfileId: null,

  setActiveProfile: (profileId, snapshot) =>
    set(() => ({
      activeProfileId: profileId,
      ...(snapshot ? sanitizeProgressSnapshot(snapshot) : createDefaultProgress()),
    })),

  hydrateProgress: (snapshot) =>
    set(() => sanitizeProgressSnapshot(snapshot)),

  markPlanetExplored: (planetId, minStars = 1) =>
    set((state) => {
      const next = applyPlanetExplored(extractSnapshot(state), planetId, minStars);
      persistAndSync(state.activeProfileId, next);
      return next;
    }),

  recordAnatomyWeek: (week, stars) =>
    set((state) => {
      const next = applyAnatomyWeekProgress(extractSnapshot(state), week, stars);
      persistAndSync(state.activeProfileId, next);
      return next;
    }),

  recordLevelComplete: (levelKey, stars) =>
    set((state) => {
      const next = applyLevelProgress(extractSnapshot(state), levelKey, stars);
      persistAndSync(state.activeProfileId, next);
      return next;
    }),

  recordQuizResult: (subject, score, total, topic) =>
    set((state) => {
      const next = applyQuizCompletion(extractSnapshot(state), subject, score, total, topic);
      persistAndSync(state.activeProfileId, next);
      return next;
    }),

  setLastActivity: (activity) =>
    set((state) => {
      const next: ProgressSnapshot = {
        ...extractSnapshot(state),
        lastActivity: activity,
      };
      persistAndSync(state.activeProfileId, next);
      return next;
    }),

  setPlanetViewMode: (mode) =>
    set((state) => {
      const next: ProgressSnapshot = {
        ...extractSnapshot(state),
        planetViewMode: mode === '3d' ? '3d' : '2d',
      };
      persistAndSync(state.activeProfileId, next);
      return next;
    }),

  resetProgress: () =>
    set((state) => {
      const fresh = createDefaultProgress();
      persistAndSync(state.activeProfileId, fresh);
      return fresh;
    }),
}));
