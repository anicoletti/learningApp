import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ELEMENTS,
  ELEMENT_WORDS,
  FAMILY_SORT_CHALLENGES,
  ATOM_TARGETS,
  CHEMISTRY_RECIPES,
  evaluateAtom,
  matchesAtomTarget,
  evaluateLabBeaker,
  getElementBySymbol,
} from '../data/elementsData.ts';
import { ANATOMY_WEEKS } from '../data/anatomyData.ts';
import { ANATOMY_ARCADE_GAMES } from '../data/anatomyArcadeData.ts';

describe('chemistry data, rules, and Anatomy Weeks 5-12 arcade games', () => {
  it('defines unique valid elements and word-spelling puzzles from real symbols', () => {
    const symbols = new Set<string>();
    const nums = new Set<number>();
    for (const el of ELEMENTS) {
      assert.equal(symbols.has(el.symbol), false, `Duplicate symbol: ${el.symbol}`);
      assert.equal(nums.has(el.atomicNumber), false, `Duplicate atomicNumber: ${el.atomicNumber}`);
      symbols.add(el.symbol);
      nums.add(el.atomicNumber);
    }

    assert.ok(ELEMENT_WORDS.length >= 8);
    for (const puzzle of ELEMENT_WORDS) {
      for (const sym of puzzle.symbols) {
        assert.ok(symbols.has(sym), `Puzzle "${puzzle.word}" uses missing symbol "${sym}"`);
      }
      assert.equal(
        puzzle.symbols.join('').toUpperCase(),
        puzzle.word.toUpperCase(),
        `Symbols do not spell ${puzzle.word}`
      );
    }

    for (const item of FAMILY_SORT_CHALLENGES) {
      const el = getElementBySymbol(item.symbol);
      assert.ok(el, `Missing sort element: ${item.symbol}`);
      assert.equal(el.family, item.family, `Mismatched family for ${item.symbol}`);
    }
  });

  it('evaluates Atom Builder targets, ions, and stability correctly', () => {
    const carbon = evaluateAtom(6, 6, 6);
    assert.equal(carbon.element?.symbol, 'C');
    assert.equal(carbon.isNeutral, true);
    assert.equal(carbon.isStable, true);

    const oxygenIon = evaluateAtom(8, 8, 10);
    assert.equal(oxygenIon.element?.symbol, 'O');
    assert.equal(oxygenIon.charge, -2);
    assert.equal(oxygenIon.isNeutral, false);

    const hTarget = ATOM_TARGETS.find((t) => t.symbol === 'H')!;
    assert.equal(matchesAtomTarget(hTarget, 1, 0, 1), true);
    assert.equal(matchesAtomTarget(hTarget, 1, 1, 1), false);
  });

  it('matches all 6 Chemistry Lab recipes and rejects unknown mixes', () => {
    assert.equal(CHEMISTRY_RECIPES.length, 6);
    for (const recipe of CHEMISTRY_RECIPES) {
      const found = evaluateLabBeaker(recipe.ingredients);
      assert.equal(found?.id, recipe.id, `Expected recipe ${recipe.id}`);
    }
    assert.equal(evaluateLabBeaker({ H: 1, Na: 2 }), null);
    assert.equal(evaluateLabBeaker({}), null);
  });

  it('assigns a playable 2D arcade game to every single Anatomy week 1 through 12', () => {
    assert.equal(ANATOMY_WEEKS.length, 12);
    for (const w of ANATOMY_WEEKS) {
      assert.ok(w.gameScreen, `Week ${w.week} is missing gameScreen`);
      assert.ok(w.gameName, `Week ${w.week} is missing gameName`);
    }

    for (let week = 5; week <= 12; week++) {
      const game = ANATOMY_ARCADE_GAMES[week];
      assert.ok(game, `Missing ANATOMY_ARCADE_GAMES entry for week ${week}`);
      if (game.mechanic === 'pipeline') {
        assert.ok((game.steps?.length ?? 0) >= 4, `Week ${week} pipeline needs steps`);
      } else {
        assert.ok((game.options?.length ?? 0) >= 4, `Week ${week} needs options`);
        assert.ok((game.scenarios?.length ?? 0) >= 5, `Week ${week} needs scenarios`);
        const optIds = new Set(game.options?.map((o) => o.id));
        for (const s of game.scenarios ?? []) {
          assert.ok(optIds.has(s.answerId), `Week ${week} scenario has invalid answerId "${s.answerId}"`);
        }
      }
    }
  });
});
