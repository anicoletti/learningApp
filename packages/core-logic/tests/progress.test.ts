import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultProgress,
  applyPlanetExplored,
  applyAnatomyWeekProgress,
  applyLevelProgress,
  applyQuizCompletion,
  calculateQuizStars,
  getTotalStars,
  getSubjectSummaries,
  updateStreakForDate,
  loadProgressFromStorage,
  saveProgressToStorage,
  PROGRESS_STORAGE_KEY,
} from '../src/progress.ts';

describe('core-logic progress & gamification engine', () => {
  it('starts with empty progress and zero stars', () => {
    const state = createDefaultProgress();
    assert.equal(getTotalStars(state), 0);
    assert.equal(state.streakDays, 0);
    assert.equal(state.lastActivity, null);
  });

  it('tracks explored planets and keeps highest star count', () => {
    let state = createDefaultProgress();
    state = applyPlanetExplored(state, 'mars', 1, '2026-12-30');
    assert.deepEqual(state.exploredPlanets, ['mars']);
    assert.equal(state.planetStars.mars, 1);

    state = applyPlanetExplored(state, 'mars', 3, '2026-12-30');
    assert.deepEqual(state.exploredPlanets, ['mars']);
    assert.equal(state.planetStars.mars, 3);

    // Lower star update never downgrades earned stars
    state = applyPlanetExplored(state, 'mars', 1, '2026-12-30');
    assert.equal(state.planetStars.mars, 3);
  });

  it('calculates daily streaks accurately across consecutive and skipped days', () => {
    let state = createDefaultProgress();
    let streak = updateStreakForDate(state, '2026-12-28');
    assert.deepEqual(streak, { streakDays: 1, lastActiveDate: '2026-12-28' });

    state = { ...state, ...streak };
    // Same day keeps streak
    assert.deepEqual(updateStreakForDate(state, '2026-12-28'), {
      streakDays: 1,
      lastActiveDate: '2026-12-28',
    });

    // Next consecutive day increments streak
    streak = updateStreakForDate(state, '2026-12-29');
    assert.deepEqual(streak, { streakDays: 2, lastActiveDate: '2026-12-29' });

    // Skipped days reset streak to 1
    state = { ...state, ...streak };
    assert.deepEqual(updateStreakForDate(state, '2026-12-31'), {
      streakDays: 1,
      lastActiveDate: '2026-12-31',
    });
  });

  it('maps quiz scores to 0-3 stars and awards topic stars', () => {
    assert.equal(calculateQuizStars(0, 5), 0);
    assert.equal(calculateQuizStars(2, 5), 1);
    assert.equal(calculateQuizStars(3, 5), 2);
    assert.equal(calculateQuizStars(5, 5), 3);

    let state = createDefaultProgress();
    state = applyQuizCompletion(state, 'astronomy', 5, 5, 'mars', '2026-12-31');
    assert.equal(state.planetStars.mars, 3);
    assert.equal(state.quizHistory.length, 1);
    assert.equal(state.quizHistory[0].starsEarned, 3);
  });

  it('aggregates total stars and subject summaries across astronomy, anatomy, and chemistry', () => {
    let state = createDefaultProgress();
    state = applyPlanetExplored(state, 'earth', 2, '2026-12-31');
    state = applyLevelProgress(state, 'space-level-1', 3, '2026-12-31');
    state = applyAnatomyWeekProgress(state, 1, 3, '2026-12-31');
    state = applyAnatomyWeekProgress(state, 2, 2, '2026-12-31');
    state = applyLevelProgress(state, 'chem-level-1', 3, '2026-12-31');

    assert.equal(getTotalStars(state), 13);
    const summaries = getSubjectSummaries(state);
    assert.equal(summaries.astronomy.completed, 1);
    assert.equal(summaries.astronomy.stars, 5);
    assert.equal(summaries.anatomy.completed, 2);
    assert.equal(summaries.anatomy.stars, 5);
    assert.equal(summaries.chemistry.completed, 1);
    assert.equal(summaries.chemistry.stars, 3);
  });

  it('persists and restores progress safely from storage and tolerates corrupted JSON', () => {
    const map = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    const saved = applyPlanetExplored(createDefaultProgress(), 'saturn', 3, '2026-12-31');
    saveProgressToStorage(saved, mockStorage);
    const loaded = loadProgressFromStorage(mockStorage);
    assert.deepEqual(loaded.exploredPlanets, ['saturn']);
    assert.equal(loaded.planetStars.saturn, 3);

    // Corrupted JSON falls back cleanly
    map.set(PROGRESS_STORAGE_KEY, '{not-valid-json');
    const recovered = loadProgressFromStorage(mockStorage);
    assert.equal(getTotalStars(recovered), 0);
    assert.equal(recovered.planetViewMode, '2d');
  });

  it('persists and restores preferred planet 2D/3D view mode safely', () => {
    const map = new Map<string, string>();
    const mockStorage = {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => {
        map.set(k, v);
      },
    };

    const def = createDefaultProgress();
    assert.equal(def.planetViewMode, '2d');

    saveProgressToStorage({ ...def, planetViewMode: '3d' }, mockStorage);
    const loaded3d = loadProgressFromStorage(mockStorage);
    assert.equal(loaded3d.planetViewMode, '3d');

    // Invalid value falls back cleanly to '2d'
    map.set(PROGRESS_STORAGE_KEY, JSON.stringify({ planetViewMode: 'invalid' }));
    assert.equal(loadProgressFromStorage(mockStorage).planetViewMode, '2d');
  });
});
