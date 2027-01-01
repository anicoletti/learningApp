import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ELEMENTS,
  ALL_ELEMENTS,
  ELEMENT_FAMILIES,
  ELEMENT_WORDS,
  FAMILY_SORT_CHALLENGES,
  ATOM_TARGETS,
  CHEMISTRY_RECIPES,
  evaluateAtom,
  matchesAtomTarget,
  evaluateLabBeaker,
  getElementBySymbol,
  getPeriodicTableGrid,
} from '../data/elementsData.ts';
import { ANATOMY_WEEKS } from '../data/anatomyData.ts';
import { ANATOMY_ARCADE_GAMES } from '../data/anatomyArcadeData.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');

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

  it('defines all 118 IUPAC elements with unique symbols, valid families, and fun names', () => {
    assert.equal(ALL_ELEMENTS.length, 118);
    const seenSymbols = new Set<string>();
    ALL_ELEMENTS.forEach((el, idx) => {
      assert.equal(el.atomicNumber, idx + 1, `Expected atomicNumber ${idx + 1}, got ${el.atomicNumber}`);
      assert.equal(seenSymbols.has(el.symbol), false, `Duplicate symbol in ALL_ELEMENTS: ${el.symbol}`);
      seenSymbols.add(el.symbol);
      assert.ok(el.family in ELEMENT_FAMILIES, `Invalid family ${el.family} for ${el.symbol}`);
      assert.ok(el.funName.trim().length > 0, `Missing funName for ${el.symbol}`);
      assert.ok(el.everydayUse.trim().length > 0, `Missing everydayUse for ${el.symbol}`);
      assert.ok(el.funFact.trim().length > 0, `Missing funFact for ${el.symbol}`);
    });
  });

  it('maps ALL_ELEMENTS and ELEMENTS onto the true 18-column Periodic Table grid with zero collisions', () => {
    const adv = getPeriodicTableGrid(ALL_ELEMENTS, 'advanced');
    assert.equal(adv.periodCount, 7);
    assert.equal(adv.mainRows[0][0]?.symbol, 'H');
    assert.equal(adv.mainRows[0][17]?.symbol, 'He');
    assert.equal(adv.mainRows[1][0]?.symbol, 'Li');
    assert.equal(adv.mainRows[1][1]?.symbol, 'Be');
    assert.equal(adv.mainRows[1][12]?.symbol, 'B');
    assert.equal(adv.mainRows[1][17]?.symbol, 'Ne');
    assert.equal(adv.mainRows[2][12]?.symbol, 'Al');
    assert.equal(adv.mainRows[2][17]?.symbol, 'Ar');
    assert.equal(adv.mainRows[6][17]?.symbol, 'Og');
    assert.equal(adv.lanthanides.length, 15);
    assert.equal(adv.actinides.length, 15);

    const mainCount = adv.mainRows.flat().filter(Boolean).length;
    assert.equal(mainCount, 88, `Expected 88 main table slots filled, got ${mainCount}`);
    assert.equal(mainCount + adv.lanthanides.length + adv.actinides.length, 118);

    const starter = getPeriodicTableGrid(ELEMENTS, 'starter');
    assert.equal(starter.periodCount, 6);
    assert.equal(starter.lanthanides.length, 0);
    assert.equal(starter.actinides.length, 0);
    const starterPlaced = starter.mainRows.flat().filter(Boolean).length;
    assert.equal(starterPlaced, ELEMENTS.length, 'All 28 Starter elements must fit with zero collisions');

    const hubSrc = fs.readFileSync(path.join(appRoot, 'screens', 'ChemistryHubScreen.tsx'), 'utf8');
    for (const token of ['useWindowDimensions', 'Starter', 'Advanced', 'Table', 'funName']) {
      assert.ok(hubSrc.includes(token), `ChemistryHubScreen must include "${token}"`);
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

    const expectedStages: Record<number, string> = {
      5: 'conveyor',
      6: 'cutaway',
      7: 'conveyor',
      8: 'vessel',
      9: 'vessel',
      10: 'cutaway',
      11: 'bloodstream',
      12: 'bloodstream',
    };

    for (let week = 5; week <= 12; week++) {
      const game = ANATOMY_ARCADE_GAMES[week];
      assert.ok(game, `Missing ANATOMY_ARCADE_GAMES entry for week ${week}`);
      assert.equal(game.stageType, expectedStages[week], `Unexpected stageType for week ${week}`);
      if (game.mechanic === 'pipeline') {
        assert.ok((game.steps?.length ?? 0) >= 4, `Week ${week} pipeline needs steps`);
        for (const step of game.steps ?? []) {
          assert.ok(step.spriteKey.trim().length > 0, `Week ${week} step "${step.id}" missing spriteKey`);
          assert.ok(step.slotX > 0 && step.slotX < 1, `Week ${week} step "${step.id}" invalid slotX`);
          assert.ok(step.slotY > 0 && step.slotY < 1, `Week ${week} step "${step.id}" invalid slotY`);
        }
      } else {
        assert.ok((game.options?.length ?? 0) >= 4, `Week ${week} needs options`);
        assert.ok((game.scenarios?.length ?? 0) >= 5, `Week ${week} needs scenarios`);
        const optIds = new Set(game.options?.map((o) => o.id));
        for (const o of game.options ?? []) {
          assert.ok(o.spriteKey.trim().length > 0, `Week ${week} option "${o.id}" missing spriteKey`);
        }
        for (const s of game.scenarios ?? []) {
          assert.ok(optIds.has(s.answerId), `Week ${week} scenario has invalid answerId "${s.answerId}"`);
          assert.ok(s.shortLabel.trim().length > 0, `Week ${week} scenario missing shortLabel`);
        }
      }
    }
  });
});
