import { describe, it, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  AVATAR_PRESETS,
  PROFILE_COLORS,
  type PublicProfile,
  isValidPin,
  isValidProfileName,
  getAvatarEmoji,
  sanitizeProgressSnapshot,
  computeProgressStats,
  sortLeaderboardEntries,
} from '../src/profiles.ts';
import {
  type ProgressSnapshot,
  PROGRESS_STORAGE_KEY,
  createDefaultProgress,
  applyPlanetExplored,
  applyAnatomyWeekProgress,
  applyLevelProgress,
  getProfileStorageKey,
  loadProfileProgressFromStorage,
  saveProfileProgressToStorage,
  saveProgressToStorage,
} from '../src/progress.ts';
import { useProgressStore, registerProgressSyncHandler } from '../src/store.ts';

function makeProfile(overrides: Partial<PublicProfile> & { id: string; name: string }): PublicProfile {
  return {
    avatar: 'astronaut',
    color: '#38BDF8',
    hasPin: false,
    astronomyStars: 0,
    anatomyStars: 0,
    chemistryStars: 0,
    totalStars: 0,
    streakDays: 0,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-31T00:00:00.000Z',
    ...overrides,
  };
}

function createMemoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => {
      map.set(k, v);
    },
  };
}

describe('core-logic profiles and leaderboard helpers', () => {
  it('defines 12 unique avatar presets and 8 valid hex profile colors', () => {
    assert.equal(AVATAR_PRESETS.length, 12);
    const ids = new Set(AVATAR_PRESETS.map((p) => p.id));
    assert.equal(ids.size, 12);
    const expectedIds = [
      'astronaut',
      'rocket',
      'planet',
      'dino',
      'robot',
      'fox',
      'owl',
      'cat',
      'star',
      'microscope',
      'flask',
      'comet',
    ];
    for (const id of expectedIds) {
      assert.equal(ids.has(id), true);
    }

    assert.equal(PROFILE_COLORS.length, 8);
    for (const color of PROFILE_COLORS) {
      assert.match(color, /^#[0-9A-Fa-f]{6}$/);
    }
  });

  it('validates PINs, profile names, and resolves avatar emojis with fallback', () => {
    assert.equal(isValidPin('1234'), true);
    assert.equal(isValidPin('0000'), true);
    assert.equal(isValidPin('123'), false);
    assert.equal(isValidPin('12345'), false);
    assert.equal(isValidPin('12a4'), false);
    assert.equal(isValidPin(''), false);

    assert.equal(isValidProfileName('Sol'), true);
    assert.equal(isValidProfileName('  A  '), true);
    assert.equal(isValidProfileName('a'.repeat(32)), true);
    assert.equal(isValidProfileName('a'.repeat(33)), false);
    assert.equal(isValidProfileName('   '), false);
    assert.equal(isValidProfileName(''), false);

    assert.equal(getAvatarEmoji('rocket'), '🚀');
    assert.equal(getAvatarEmoji('flask'), '🧪');
    assert.equal(getAvatarEmoji('unknown-avatar'), AVATAR_PRESETS[0].emoji);
  });

  it('sanitizes invalid, corrupted, and out-of-range progress snapshots', () => {
    assert.deepEqual(sanitizeProgressSnapshot(null), createDefaultProgress());
    assert.deepEqual(sanitizeProgressSnapshot('bad'), createDefaultProgress());
    assert.deepEqual(sanitizeProgressSnapshot([]), createDefaultProgress());
    assert.deepEqual(sanitizeProgressSnapshot(42), createDefaultProgress());

    const sanitized = sanitizeProgressSnapshot({
      exploredPlanets: ['mars', 'mars', '', 123, 'venus'],
      planetStars: { mars: 99, venus: -4, earth: 2.6, bad: Number.NaN, str: '3' },
      completedAnatomyWeeks: [3, 1, 3, -1, 0, 2.5, '4'],
      anatomyStars: { 1: 10, 2: -2, 0: 3, abc: 2 },
      levelStars: { 'chem-level-1': 5, 'space-level-1': 1.4, bad: Infinity },
      quizHistory: [
        { subject: 'astronomy', topic: 'mars', score: 4.7, total: 5, starsEarned: 8, date: '2026-12-31' },
        { subject: 'history', score: 1, total: 1, starsEarned: 1, date: '2026-12-31' },
        null,
        { subject: 'chemistry', score: -2, total: 5, starsEarned: -1, date: '2026-12-31' },
      ],
      streakDays: -5,
      lastActiveDate: '',
      lastActivity: { screen: 'SpaceHub', label: 'Space', params: ['not-object'] },
      planetViewMode: '3d',
    });

    assert.deepEqual(sanitized.exploredPlanets, ['mars', 'venus']);
    assert.deepEqual(sanitized.planetStars, { mars: 3, venus: 0, earth: 3 });
    assert.deepEqual(sanitized.completedAnatomyWeeks, [1, 3]);
    assert.deepEqual(sanitized.anatomyStars, { 1: 3, 2: 0 });
    assert.deepEqual(sanitized.levelStars, { 'chem-level-1': 3, 'space-level-1': 1 });
    assert.equal(sanitized.quizHistory.length, 2);
    assert.deepEqual(sanitized.quizHistory[0], {
      subject: 'astronomy',
      topic: 'mars',
      score: 5,
      total: 5,
      starsEarned: 3,
      date: '2026-12-31',
    });
    assert.deepEqual(sanitized.quizHistory[1], {
      subject: 'chemistry',
      score: 0,
      total: 5,
      starsEarned: 0,
      date: '2026-12-31',
    });
    assert.equal(sanitized.streakDays, 0);
    assert.equal(sanitized.lastActiveDate, null);
    assert.deepEqual(sanitized.lastActivity, { screen: 'SpaceHub', label: 'Space' });
    assert.equal(sanitized.planetViewMode, '3d');

    const invalidView = sanitizeProgressSnapshot({ planetViewMode: 'vr', streakDays: 3.9 });
    assert.equal(invalidView.planetViewMode, '2d');
    assert.equal(invalidView.streakDays, 3);
  });

  it('computes progress stats accurately', () => {
    let snap = createDefaultProgress();
    snap = applyPlanetExplored(snap, 'earth', 2, '2026-12-30');
    snap = applyLevelProgress(snap, 'space-level-1', 3, '2026-12-31');
    snap = applyAnatomyWeekProgress(snap, 1, 3, '2026-12-31');
    snap = applyLevelProgress(snap, 'chem-level-1', 2, '2026-12-31');

    assert.deepEqual(computeProgressStats(snap), {
      astronomyStars: 5,
      anatomyStars: 3,
      chemistryStars: 2,
      totalStars: 10,
      streakDays: 2,
    });
  });

  it('sorts leaderboard entries across all 4 subjects with competition ranking and tie-breakers', () => {
    const profiles: PublicProfile[] = [
      makeProfile({
        id: 'p1',
        name: 'Zoe',
        astronomyStars: 6,
        anatomyStars: 3,
        chemistryStars: 1,
        totalStars: 10,
        streakDays: 4,
      }),
      makeProfile({
        id: 'p2',
        name: 'alex',
        astronomyStars: 6,
        anatomyStars: 6,
        chemistryStars: 3,
        totalStars: 15,
        streakDays: 2,
      }),
      makeProfile({
        id: 'p3',
        name: 'Maya',
        astronomyStars: 6,
        anatomyStars: 6,
        chemistryStars: 3,
        totalStars: 15,
        streakDays: 5,
      }),
      makeProfile({
        id: 'p4',
        name: 'Ben',
        astronomyStars: 3,
        anatomyStars: 6,
        chemistryStars: 6,
        totalStars: 15,
        streakDays: 5,
      }),
    ];

    // All stars: Ben (15, s5), Maya (15, s5), alex (15, s2), Zoe (10, s4) -> ranks 1, 1, 1, 4
    const allBoard = sortLeaderboardEntries(profiles, 'all');
    assert.deepEqual(
      allBoard.map((e) => ({ id: e.id, rank: e.rank, subjectStars: e.subjectStars })),
      [
        { id: 'p4', rank: 1, subjectStars: 15 },
        { id: 'p3', rank: 1, subjectStars: 15 },
        { id: 'p2', rank: 1, subjectStars: 15 },
        { id: 'p1', rank: 4, subjectStars: 10 },
      ]
    );

    // Astronomy: alex (6, total 15, s2), Maya (6, total 15, s5 -> Maya first), Zoe (6, total 10), Ben (3)
    const astroBoard = sortLeaderboardEntries(profiles, 'astronomy');
    assert.deepEqual(
      astroBoard.map((e) => ({ id: e.id, rank: e.rank, subjectStars: e.subjectStars })),
      [
        { id: 'p3', rank: 1, subjectStars: 6 },
        { id: 'p2', rank: 1, subjectStars: 6 },
        { id: 'p1', rank: 1, subjectStars: 6 },
        { id: 'p4', rank: 4, subjectStars: 3 },
      ]
    );

    // Anatomy: Ben (6, s5), Maya (6, s5), alex (6, s2), Zoe (3)
    const anatomyBoard = sortLeaderboardEntries(profiles, 'anatomy');
    assert.deepEqual(
      anatomyBoard.map((e) => ({ id: e.id, rank: e.rank, subjectStars: e.subjectStars })),
      [
        { id: 'p4', rank: 1, subjectStars: 6 },
        { id: 'p3', rank: 1, subjectStars: 6 },
        { id: 'p2', rank: 1, subjectStars: 6 },
        { id: 'p1', rank: 4, subjectStars: 3 },
      ]
    );

    // Chemistry: Ben (6), Maya (3, s5), alex (3, s2), Zoe (1) -> ranks 1, 2, 2, 4
    const chemBoard = sortLeaderboardEntries(profiles, 'chemistry');
    assert.deepEqual(
      chemBoard.map((e) => ({ id: e.id, rank: e.rank, subjectStars: e.subjectStars })),
      [
        { id: 'p4', rank: 1, subjectStars: 6 },
        { id: 'p3', rank: 2, subjectStars: 3 },
        { id: 'p2', rank: 2, subjectStars: 3 },
        { id: 'p1', rank: 4, subjectStars: 1 },
      ]
    );
  });

  it('isolates per-profile storage keys and recovers from corrupted JSON', () => {
    assert.equal(getProfileStorageKey('kid-1'), 'sols_science_hub_profile_kid-1_v2');
    assert.notEqual(getProfileStorageKey('kid-1'), PROGRESS_STORAGE_KEY);

    const storage = createMemoryStorage();
    const legacy = applyPlanetExplored(createDefaultProgress(), 'jupiter', 3, '2026-12-31');
    saveProgressToStorage(legacy, storage);

    const kid1 = applyPlanetExplored(createDefaultProgress(), 'mars', 2, '2026-12-31');
    const kid2 = applyAnatomyWeekProgress(createDefaultProgress(), 2, 3, '2026-12-31');
    saveProfileProgressToStorage('kid-1', kid1, storage);
    saveProfileProgressToStorage('kid-2', kid2, storage);

    assert.deepEqual(loadProfileProgressFromStorage('kid-1', storage).exploredPlanets, ['mars']);
    assert.deepEqual(loadProfileProgressFromStorage('kid-1', storage).completedAnatomyWeeks, []);
    assert.deepEqual(loadProfileProgressFromStorage('kid-2', storage).exploredPlanets, []);
    assert.deepEqual(loadProfileProgressFromStorage('kid-2', storage).completedAnatomyWeeks, [2]);

    // Unseen profile does not auto-import legacy storage
    assert.deepEqual(loadProfileProgressFromStorage('new-kid', storage).exploredPlanets, []);

    // Corrupted JSON falls back cleanly
    storage.setItem(getProfileStorageKey('broken'), '{not-json');
    assert.deepEqual(loadProfileProgressFromStorage('broken', storage), createDefaultProgress());
  });
});

describe('core-logic useProgressStore multi-profile sync', () => {
  const syncCalls: Array<{ profileId: string; snapshot: ProgressSnapshot }> = [];

  beforeEach(() => {
    syncCalls.length = 0;
    registerProgressSyncHandler((profileId, snapshot) => {
      syncCalls.push({ profileId, snapshot });
    });
    useProgressStore.getState().setActiveProfile(null);
  });

  afterEach(() => {
    registerProgressSyncHandler(null);
    useProgressStore.getState().setActiveProfile(null);
  });

  it('starts with null activeProfileId and does not trigger sync on setActiveProfile or hydrateProgress', () => {
    assert.equal(useProgressStore.getState().activeProfileId, null);

    useProgressStore.getState().setActiveProfile('profile-a');
    assert.equal(useProgressStore.getState().activeProfileId, 'profile-a');
    assert.deepEqual(useProgressStore.getState().exploredPlanets, []);
    assert.equal(syncCalls.length, 0);

    const serverSnap = applyPlanetExplored(createDefaultProgress(), 'saturn', 3, '2026-12-31');
    useProgressStore.getState().hydrateProgress(serverSnap);
    assert.deepEqual(useProgressStore.getState().exploredPlanets, ['saturn']);
    assert.equal(useProgressStore.getState().planetStars.saturn, 3);
    assert.equal(syncCalls.length, 0);
  });

  it('triggers sync handler with activeProfileId on mutating actions and skips sync when null', () => {
    // No active profile: mutation should not invoke sync handler
    useProgressStore.getState().markPlanetExplored('earth', 2);
    assert.equal(syncCalls.length, 0);

    // Activate profile-b without snapshot -> starts clean (does not keep earth)
    useProgressStore.getState().setActiveProfile('profile-b');
    assert.deepEqual(useProgressStore.getState().exploredPlanets, []);
    assert.equal(syncCalls.length, 0);

    useProgressStore.getState().markPlanetExplored('mars', 3);
    assert.equal(syncCalls.length, 1);
    assert.equal(syncCalls[0].profileId, 'profile-b');
    assert.deepEqual(syncCalls[0].snapshot.exploredPlanets, ['mars']);
    assert.equal(syncCalls[0].snapshot.planetStars.mars, 3);

    useProgressStore.getState().setPlanetViewMode('3d');
    assert.equal(syncCalls.length, 2);
    assert.equal(syncCalls[1].profileId, 'profile-b');
    assert.equal(syncCalls[1].snapshot.planetViewMode, '3d');

    useProgressStore.getState().resetProgress();
    assert.equal(syncCalls.length, 3);
    assert.equal(syncCalls[2].profileId, 'profile-b');
    assert.deepEqual(syncCalls[2].snapshot.exploredPlanets, []);
    assert.equal(useProgressStore.getState().activeProfileId, 'profile-b');
  });
});
