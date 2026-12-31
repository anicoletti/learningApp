import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PLANET_QUIZ_IDS, quizQuestions, selectQuizQuestions } from '../data/quizData.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');

describe('solarSystem data and screen integrity', () => {
  it('ensures every quiz question has a unique id, valid scope, valid planetId, 4 unique options, valid correctAnswer, and explanation', () => {
    assert.ok(quizQuestions.length >= 60, `Expected at least 60 quiz questions, got ${quizQuestions.length}`);
    const seenIds = new Set<number>();
    const validPlanets = new Set<string>(PLANET_QUIZ_IDS);

    for (const q of quizQuestions) {
      assert.equal(seenIds.has(q.id), false, `Duplicate quiz id: ${q.id}`);
      seenIds.add(q.id);
      assert.ok(
        q.scope === 'planet' || q.scope === 'solar-system',
        `Invalid scope "${q.scope}" for quiz id ${q.id}`
      );
      assert.ok(
        validPlanets.has(q.planetId),
        `Invalid planetId "${q.planetId}" for quiz id ${q.id}`
      );
      assert.ok(q.question.trim().length > 0, `Empty question text for id ${q.id}`);
      assert.ok(q.explanation.trim().length > 10, `Missing explanation for quiz id ${q.id}`);
      assert.equal(q.options.length, 4, `Expected 4 options for quiz id ${q.id}`);
      const uniqueOptions = new Set(q.options.map((opt) => opt.trim()));
      assert.equal(uniqueOptions.size, 4, `Expected 4 unique non-empty options for quiz id ${q.id}`);
      assert.ok(
        q.options.includes(q.correctAnswer),
        `Correct answer "${q.correctAnswer}" not in options for quiz id ${q.id}`
      );
      if (q.scope === 'planet') {
        const lowerAnswer = q.correctAnswer.trim().toLowerCase();
        assert.notEqual(
          lowerAnswer,
          q.planetId,
          `Planet-specific quiz id ${q.id} should not use the planet's own name as the answer`
        );
        assert.notEqual(
          lowerAnswer,
          `the ${q.planetId}`,
          `Planet-specific quiz id ${q.id} should not use "the ${q.planetId}" as the answer`
        );
      }
    }
  });

  it('provides at least 5 planet-specific questions for every solar system world', () => {
    for (const id of PLANET_QUIZ_IDS) {
      const worldQuestions = quizQuestions.filter(
        (q) => q.scope === 'planet' && q.planetId === id
      );
      assert.ok(
        worldQuestions.length >= 5,
        `Expected at least 5 planet-specific questions for ${id}, found ${worldQuestions.length}`
      );
    }
  });

  it('selects strictly planet-specific unique questions for all 10 worlds', () => {
    for (const id of PLANET_QUIZ_IDS) {
      for (let run = 0; run < 5; run += 1) {
        const selected = selectQuizQuestions(id, 5);
        assert.equal(selected.length, 5, `Expected 5 questions for ${id} (run ${run})`);
        const ids = new Set(selected.map((q) => q.id));
        assert.equal(ids.size, 5, `Expected 5 unique questions for ${id} (run ${run})`);
        for (const q of selected) {
          assert.equal(q.scope, 'planet', `Expected planet scope for ${id}, got ${q.scope}`);
          assert.equal(q.planetId, id, `Expected planetId ${id}, got ${q.planetId}`);
        }
      }
    }
  });

  it('selects 5 unique questions spanning 5 distinct worlds for the general Solar System quiz', () => {
    const selected = selectQuizQuestions(undefined, 5);
    assert.equal(selected.length, 5);
    const ids = new Set(selected.map((q) => q.id));
    const planets = new Set(selected.map((q) => q.planetId));
    assert.equal(ids.size, 5, 'Expected 5 unique question ids');
    assert.equal(planets.size, 5, 'Expected 5 distinct worlds in Solar System quiz');
  });

  it('handles unknown planetId gracefully and never mutates original quizQuestions option order', () => {
    const snapshot = quizQuestions.map((q) => ({ id: q.id, options: [...q.options] }));

    const fallback = selectQuizQuestions('krypton', 5);
    assert.equal(fallback.length, 5);
    for (const q of fallback) {
      assert.ok(q.options.includes(q.correctAnswer));
    }

    for (let i = 0; i < 10; i += 1) {
      selectQuizQuestions('venus', 5);
      selectQuizQuestions(undefined, 5);
    }

    for (let i = 0; i < quizQuestions.length; i += 1) {
      assert.equal(quizQuestions[i].id, snapshot[i].id);
      assert.deepEqual(quizQuestions[i].options, snapshot[i].options);
    }
  });

  it('ensures App.tsx only imports existing screen files', () => {
    const appSource = fs.readFileSync(path.join(appRoot, 'App.tsx'), 'utf8');
    const screenImportPattern = /['"](\.\/screens\/[^'"]+)['"]/g;
    const matches = [...appSource.matchAll(screenImportPattern)];
    assert.ok(matches.length >= 10, 'Expected screen imports in App.tsx');

    for (const match of matches) {
      const relImport = match[1];
      const tsxPath = path.join(appRoot, `${relImport}.tsx`);
      const tsPath = path.join(appRoot, `${relImport}.ts`);
      assert.ok(
        fs.existsSync(tsxPath) || fs.existsSync(tsPath),
        `App.tsx imports missing screen file: ${relImport}`
      );
    }
  });

  it('ensures no screen renders a duplicate TopBar or floating legacy Back button', () => {
    const screensDir = path.join(appRoot, 'screens');
    const screenFiles = fs.readdirSync(screensDir).filter((f) => f.endsWith('.tsx'));

    for (const file of screenFiles) {
      const content = fs.readFileSync(path.join(screensDir, file), 'utf8');
      assert.equal(
        content.includes('>← Back<'),
        false,
        `Screen ${file} should not render a duplicate "← Back" button (handled by unified App TopBar)`
      );
    }
  });
});
