import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ANATOMY_WEEKS, getAnatomyWeek } from '../data/anatomyData.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');

describe('anatomy curriculum and Week 1-4 2D games integrity', () => {
  it('defines 12 sequential weeks with unique item IDs, hints, and descriptions', () => {
    assert.equal(ANATOMY_WEEKS.length, 12);
    ANATOMY_WEEKS.forEach((weekData, idx) => {
      assert.equal(weekData.week, idx + 1, `Expected sequential week ${idx + 1}`);
      assert.ok(weekData.title.trim().length > 0, `Missing title for week ${weekData.week}`);
      assert.ok(weekData.question.trim().length > 0, `Missing question for week ${weekData.week}`);
      assert.ok(weekData.items.length >= 3, `Expected at least 3 items for week ${weekData.week}`);

      const seenItemIds = new Set<string>();
      for (const item of weekData.items) {
        assert.equal(seenItemIds.has(item.id), false, `Duplicate item id ${item.id} in week ${weekData.week}`);
        seenItemIds.add(item.id);
        assert.ok(item.label.trim().length > 0, `Missing label in week ${weekData.week}`);
        assert.ok(item.info.trim().length > 10, `Missing info for ${item.id} in week ${weekData.week}`);
        assert.ok(item.hint.trim().length > 5, `Missing hint for ${item.id} in week ${weekData.week}`);
      }
    });
  });

  it('defines Week 2 Axial Skeleton accurately without pelvis', () => {
    const week2 = getAnatomyWeek(2);
    assert.ok(week2, 'Week 2 must exist');
    const ids = week2.items.map((item) => item.id);
    assert.deepEqual(ids, ['skull', 'sternum', 'ribs', 'vertebrae']);
    assert.equal(ids.includes('pelvis'), false, 'Pelvis must not appear in Week 2 Axial Skeleton');
  });

  it('keeps Skeleton Assembly game accurate with Phaser.Scale.FIT and no pelvis references', () => {
    const source = fs.readFileSync(path.join(appRoot, 'screens', 'AnatomySkeletonAssemblyScreen.tsx'), 'utf8');
    assert.equal(/pelvis/i.test(source), false, 'AnatomySkeletonAssemblyScreen must not reference pelvis');
    for (const bone of ['skull', 'sternum', 'ribs', 'vertebrae']) {
      assert.ok(source.includes(bone), `Expected bone "${bone}" in AnatomySkeletonAssemblyScreen`);
    }
    assert.ok(source.includes('Phaser.Scale.FIT'), 'Expected Phaser.Scale.FIT in AnatomySkeletonAssemblyScreen');
    assert.ok(source.includes('Phaser.GameObjects.Container'), 'Expected draggable bone Container so labels move with shapes');
  });

  it('upgrades all Week 1-4 2D game screens with Phaser.Scale.FIT, star awards, and playable native fallback', () => {
    const files = [
      'AnatomyTissueDefenseScreen.tsx',
      'AnatomySkeletonAssemblyScreen.tsx',
      'AnatomySystemOperatorScreen.tsx',
      'AnatomyActionPotentialScreen.tsx',
    ];
    for (const file of files) {
      const source = fs.readFileSync(path.join(appRoot, 'screens', file), 'utf8');
      assert.ok(source.includes('Phaser.Scale.FIT'), `${file} must use Phaser.Scale.FIT`);
      assert.ok(source.includes('recordAnatomyWeek'), `${file} must award stars via recordAnatomyWeek`);
      assert.equal(
        source.includes('currently runs in the Web version'),
        false,
        `${file} must provide playable Native Android UI instead of placeholder text`
      );
    }
  });

  it('always passes { week: data.week } when launching any Anatomy 2D arcade game from AnatomyGenericScreen', () => {
    const source = fs.readFileSync(path.join(appRoot, 'screens', 'AnatomyGenericScreen.tsx'), 'utf8');
    const bareNavigatePattern = /navigation\.navigate\(\s*data\.gameScreen\s*\)/g;
    assert.equal(
      bareNavigatePattern.test(source),
      false,
      'AnatomyGenericScreen must never call navigation.navigate(data.gameScreen) without { week: data.week }'
    );
    assert.ok(
      source.includes('navigation.navigate(data.gameScreen, { week: data.week })'),
      'AnatomyGenericScreen must pass { week: data.week } when launching data.gameScreen'
    );
  });
});
