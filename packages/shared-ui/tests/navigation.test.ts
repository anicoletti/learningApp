import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialNavState,
  pushRoute,
  popRoute,
  replaceRoute,
  canGoBack,
  getScreenMeta,
  getBackLabel,
} from '../src/navigation.ts';

describe('shared-ui navigation state engine', () => {
  it('starts on Home with empty history and cannot go back', () => {
    const state = createInitialNavState();
    assert.equal(state.current.screen, 'Home');
    assert.deepEqual(state.history, []);
    assert.equal(canGoBack(state), false);
    assert.equal(getBackLabel(state), 'Home');
  });

  it('pushes hubs and child screens and computes accurate back labels', () => {
    let state = createInitialNavState();
    state = pushRoute(state, 'SpaceHub');
    assert.equal(state.current.screen, 'SpaceHub');
    assert.equal(state.history.length, 1);
    assert.equal(getBackLabel(state), 'Home');

    state = pushRoute(state, 'PlanetDetail', { planetId: 'mars' });
    assert.equal(state.current.screen, 'PlanetDetail');
    assert.deepEqual(state.current.params, { planetId: 'mars' });
    assert.equal(state.history.length, 2);
    assert.equal(getBackLabel(state), 'Astronomy Hub');
  });

  it('prevents circular history loops when navigating back to a hub', () => {
    let state = createInitialNavState();
    state = pushRoute(state, 'AnatomyHub');
    state = pushRoute(state, 'AnatomyWeek1');
    state = pushRoute(state, 'AnatomyTissueDefense');
    assert.equal(state.history.length, 3);

    // Jumping back to AnatomyHub resets history cleanly to [Home]
    state = pushRoute(state, 'AnatomyHub');
    assert.equal(state.current.screen, 'AnatomyHub');
    assert.equal(state.history.length, 1);
    assert.equal(state.history[0].screen, 'Home');
  });

  it('unwinds history when navigating to a previously visited non-hub screen', () => {
    let state = createInitialNavState();
    state = pushRoute(state, 'SpaceHub');
    state = pushRoute(state, 'Level1');
    state = pushRoute(state, 'Quiz');
    assert.equal(state.history.length, 3);

    // Navigating back to Level1 unwinds Quiz instead of creating a cycle
    state = pushRoute(state, 'Level1');
    assert.equal(state.current.screen, 'Level1');
    assert.equal(state.history.length, 2);
    assert.equal(state.history[1].screen, 'SpaceHub');
  });

  it('clears history when navigating to Home', () => {
    let state = createInitialNavState();
    state = pushRoute(state, 'SpaceHub');
    state = pushRoute(state, 'Level1');
    state = pushRoute(state, 'Home');
    assert.equal(state.current.screen, 'Home');
    assert.deepEqual(state.history, []);
  });

  it('replaces current screen without growing history on Next Week', () => {
    let state = createInitialNavState();
    state = pushRoute(state, 'AnatomyHub');
    state = pushRoute(state, 'AnatomyWeek1');
    state = replaceRoute(state, 'AnatomyWeek2');
    state = replaceRoute(state, 'AnatomyWeek', { week: 3 });

    assert.equal(state.current.screen, 'AnatomyWeek');
    assert.deepEqual(state.current.params, { week: 3 });
    assert.equal(state.history.length, 2);
    assert.equal(getBackLabel(state), 'Anatomy Hub');
  });

  it('pops cleanly all the way back to Home and stays on Home', () => {
    let state = createInitialNavState();
    state = pushRoute(state, 'AnatomyHub');
    state = pushRoute(state, 'AnatomyWeek', { week: 4 });

    state = popRoute(state);
    assert.equal(state.current.screen, 'AnatomyHub');

    state = popRoute(state);
    assert.equal(state.current.screen, 'Home');

    state = popRoute(state);
    assert.equal(state.current.screen, 'Home');
    assert.deepEqual(state.history, []);
  });

  it('formats dynamic week metadata for AnatomyWeek and AnatomyArcade screens', () => {
    const meta = getScreenMeta('AnatomyWeek', { week: 6 });
    assert.equal(meta.title, 'Week 6: Anatomy');
    assert.equal(meta.shortLabel, 'Week 6');

    const arcadeMeta = getScreenMeta('AnatomyArcade', { week: 8 });
    assert.equal(arcadeMeta.title, 'Week 8: 2D Arcade');
    assert.equal(arcadeMeta.shortLabel, 'Week 8 Arcade');
  });

  it('treats ChemistryHub as a top-level hub and unwinds history to Home', () => {
    let state = createInitialNavState();
    state = pushRoute(state, 'ChemistryHub');
    state = pushRoute(state, 'ChemistryLevel1');
    state = pushRoute(state, 'ChemistryLevel4');
    assert.equal(state.history.length, 3);

    state = pushRoute(state, 'ChemistryHub');
    assert.equal(state.current.screen, 'ChemistryHub');
    assert.equal(state.history.length, 1);
    assert.equal(state.history[0].screen, 'Home');
    assert.equal(getBackLabel(state), 'Home');
  });

  it('provides accurate metadata for ProfilePicker, Leaderboard, and ProfileManager', () => {
    assert.deepEqual(getScreenMeta('ProfilePicker'), {
      title: "Who's Exploring?",
      shortLabel: 'Profiles',
      accent: '#FBBF24',
      hub: 'Home',
    });
    assert.deepEqual(getScreenMeta('Leaderboard'), {
      title: 'Family Leaderboard',
      shortLabel: 'Leaderboard',
      accent: '#FBBF24',
      hub: 'Home',
    });
    assert.deepEqual(getScreenMeta('ProfileManager'), {
      title: 'Parent Manager',
      shortLabel: 'Manage Users',
      accent: '#A78BFA',
      hub: 'Home',
    });
  });

  it('supports navigating to and from ProfilePicker, Leaderboard, and ProfileManager', () => {
    let state = createInitialNavState();

    state = pushRoute(state, 'ProfilePicker');
    assert.equal(state.current.screen, 'ProfilePicker');
    assert.equal(canGoBack(state), true);
    assert.equal(getBackLabel(state), 'Home');

    state = pushRoute(state, 'ProfileManager');
    assert.equal(state.current.screen, 'ProfileManager');
    assert.equal(state.history.length, 2);
    assert.equal(getBackLabel(state), 'Profiles');

    state = popRoute(state);
    assert.equal(state.current.screen, 'ProfilePicker');

    state = pushRoute(state, 'Leaderboard');
    assert.equal(state.current.screen, 'Leaderboard');
    assert.equal(getBackLabel(state), 'Profiles');

    state = replaceRoute(state, 'ProfileManager');
    assert.equal(state.current.screen, 'ProfileManager');
    assert.equal(state.history.length, 2);

    state = popRoute(state);
    assert.equal(state.current.screen, 'ProfilePicker');
    state = popRoute(state);
    assert.equal(state.current.screen, 'Home');
    assert.equal(canGoBack(state), false);

    // Direct open of Leaderboard from a hub preserves hub back label
    state = pushRoute(state, 'SpaceHub');
    state = pushRoute(state, 'Leaderboard');
    assert.equal(getBackLabel(state), 'Astronomy Hub');
    state = popRoute(state);
    assert.equal(state.current.screen, 'SpaceHub');
  });
});
