import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { COLORS, SUBJECT_THEMES, SPACING, RADII, getSubjectTheme } from '../src/theme.ts';

describe('shared-ui design tokens', () => {
  it('defines deep space background and high-contrast text tokens', () => {
    assert.equal(COLORS.bgPrimary, '#0B1026');
    assert.equal(COLORS.textPrimary, '#FFFFFF');
    assert.equal(COLORS.gold, '#FBBF24');
  });

  it('provides distinct theme tokens for astronomy, anatomy, and chemistry', () => {
    const astronomy = getSubjectTheme('astronomy');
    const anatomy = getSubjectTheme('anatomy');
    const chemistry = getSubjectTheme('chemistry');

    assert.equal(astronomy.label, 'ASTRONOMY');
    assert.equal(anatomy.label, 'BIOLOGY');
    assert.equal(chemistry.label, 'CHEMISTRY');
    assert.notEqual(astronomy.accent, anatomy.accent);
    assert.notEqual(anatomy.accent, chemistry.accent);
    assert.equal(Object.keys(SUBJECT_THEMES).length, 3);
  });

  it('maintains monotonically increasing spacing and radii scales', () => {
    assert.ok(SPACING.xs < SPACING.sm && SPACING.sm < SPACING.md && SPACING.md < SPACING.lg);
    assert.ok(RADII.sm < RADII.md && RADII.md < RADII.lg && RADII.lg < RADII.pill);
  });
});
