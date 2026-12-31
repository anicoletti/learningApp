import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { quizQuestions, selectQuizQuestions } from '../data/quizData.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');

describe('solarSystem data and screen integrity', () => {
  it('ensures every quiz question has a unique id, 4 options, valid correctAnswer, planetId, and explanation', () => {
    assert.ok(quizQuestions.length >= 18, 'Expected at least 18 quiz questions');
    const seenIds = new Set<number>();

    for (const q of quizQuestions) {
      assert.equal(seenIds.has(q.id), false, `Duplicate quiz id: ${q.id}`);
      seenIds.add(q.id);
      assert.ok(q.planetId.trim().length > 0, `Missing planetId for quiz id ${q.id}`);
      assert.ok(q.question.trim().length > 0, `Empty question text for id ${q.id}`);
      assert.ok(q.explanation.trim().length > 10, `Missing explanation for quiz id ${q.id}`);
      assert.equal(q.options.length, 4, `Expected 4 options for quiz id ${q.id}`);
      assert.ok(
        q.options.includes(q.correctAnswer),
        `Correct answer "${q.correctAnswer}" not in options for quiz id ${q.id}`
      );
    }
  });

  it('selects targeted planet quiz questions when planetId is provided', () => {
    const marsQuiz = selectQuizQuestions('mars', 5);
    assert.equal(marsQuiz.length, 5);
    assert.ok(
      marsQuiz.some((q) => q.planetId === 'mars'),
      'Expected Mars quiz to include Mars-specific questions'
    );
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
