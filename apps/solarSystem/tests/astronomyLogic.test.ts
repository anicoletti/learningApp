import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PLANET_FACT_CARDS,
  ORBITAL_DATA,
  ORBITAL_CHALLENGES,
  computePlanetAge,
  computeLightTravelLabel,
  evaluateBuiltPlanet,
  calculateNightSkyPositions,
} from '../data/astronomyLogic.ts';

describe('astronomy Level 2-4 logic and Night Sky math', () => {
  it('provides fact cards covering all 10 solar system worlds', () => {
    const ids = new Set(PLANET_FACT_CARDS.map((c) => c.planetId));
    const expected = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
    for (const id of expected) {
      assert.equal(ids.has(id), true, `Missing fact card for ${id}`);
    }
    assert.ok(ORBITAL_DATA.length === 9);
    assert.ok(ORBITAL_CHALLENGES.length >= 6);
  });

  it('computes planet age and light travel labels cleanly', () => {
    assert.equal(computePlanetAge(10, 365.25), 10);
    assert.ok(computePlanetAge(10, 88) > 40, 'Age on Mercury should exceed 40 for a 10-year-old');
    assert.equal(computeLightTravelLabel(8.3), '8.3 min');
    assert.equal(computeLightTravelLabel(250), '4.2 hrs');
  });

  it('evaluates all 4 Build-a-Planet discovery missions accurately', () => {
    const earth = evaluateBuiltPlanet({
      distanceAU: 1.0,
      gravityG: 1.0,
      gases: ['nitrogen', 'oxygen'],
      oceanPct: 70,
    });
    assert.equal(earth.habitable, true);
    assert.ok(earth.matchedMissionIds.includes('habitable'));

    const jupiter = evaluateBuiltPlanet({
      distanceAU: 5.2,
      gravityG: 2.4,
      gases: ['hydrogen', 'helium'],
      oceanPct: 0,
    });
    assert.ok(jupiter.matchedMissionIds.includes('gas-giant'));

    const neptune = evaluateBuiltPlanet({
      distanceAU: 20,
      gravityG: 1.1,
      gases: ['hydrogen', 'methane'],
      oceanPct: 10,
    });
    assert.ok(neptune.matchedMissionIds.includes('ice-giant'));

    const venus = evaluateBuiltPlanet({
      distanceAU: 0.7,
      gravityG: 0.9,
      gases: ['co2'],
      oceanPct: 0,
    });
    assert.ok(venus.matchedMissionIds.includes('hot-greenhouse'));
  });

  it('calculates valid non-NaN Night Sky positions across multiple dates', () => {
    const dates = [
      new Date('2026-01-15T12:00:00Z'),
      new Date('2026-06-21T12:00:00Z'),
      new Date('2026-12-31T12:00:00Z'),
    ];
    for (const d of dates) {
      const positions = calculateNightSkyPositions(d);
      assert.deepEqual(
        positions.map((p) => p.id),
        ['mercury', 'venus', 'mars', 'jupiter', 'saturn']
      );
      for (const p of positions) {
        assert.equal(Number.isNaN(p.elongationDeg), false);
        assert.ok(p.elongationDeg >= 0 && p.elongationDeg <= 180, `Invalid elongation: ${p.elongationDeg}`);
        assert.ok(p.domeX >= 0 && p.domeX <= 1, `Invalid domeX: ${p.domeX}`);
        assert.ok(p.domeY >= 0 && p.domeY <= 1, `Invalid domeY: ${p.domeY}`);
      }
    }
  });
});
