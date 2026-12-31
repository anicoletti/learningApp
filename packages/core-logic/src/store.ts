import { create } from 'zustand';
import {
  ProgressSnapshot,
  LastActivity,
  QuizRecord,
  createDefaultProgress,
  loadProgressFromStorage,
  saveProgressToStorage,
  applyPlanetExplored,
  applyAnatomyWeekProgress,
  applyLevelProgress,
  applyQuizCompletion,
} from './progress';

export interface ProgressStore extends ProgressSnapshot {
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

const initialState = loadProgressFromStorage();

export const useProgressStore = create<ProgressStore>((set) => ({
  ...initialState,

  markPlanetExplored: (planetId, minStars = 1) =>
    set((state) => {
      const next = applyPlanetExplored(extractSnapshot(state), planetId, minStars);
      saveProgressToStorage(next);
      return next;
    }),

  recordAnatomyWeek: (week, stars) =>
    set((state) => {
      const next = applyAnatomyWeekProgress(extractSnapshot(state), week, stars);
      saveProgressToStorage(next);
      return next;
    }),

  recordLevelComplete: (levelKey, stars) =>
    set((state) => {
      const next = applyLevelProgress(extractSnapshot(state), levelKey, stars);
      saveProgressToStorage(next);
      return next;
    }),

  recordQuizResult: (subject, score, total, topic) =>
    set((state) => {
      const next = applyQuizCompletion(extractSnapshot(state), subject, score, total, topic);
      saveProgressToStorage(next);
      return next;
    }),

  setLastActivity: (activity) =>
    set((state) => {
      const next: ProgressSnapshot = {
        ...extractSnapshot(state),
        lastActivity: activity,
      };
      saveProgressToStorage(next);
      return next;
    }),

  setPlanetViewMode: (mode) =>
    set((state) => {
      const next: ProgressSnapshot = {
        ...extractSnapshot(state),
        planetViewMode: mode === '3d' ? '3d' : '2d',
      };
      saveProgressToStorage(next);
      return next;
    }),

  resetProgress: () =>
    set(() => {
      const fresh = createDefaultProgress();
      saveProgressToStorage(fresh);
      return fresh;
    }),
}));
