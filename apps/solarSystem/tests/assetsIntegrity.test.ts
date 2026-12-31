import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');

describe('Phase 5 visual assets, 3D textures, NASA galleries, and HUD integrity', () => {
  it('bundles all 11 seamless 2:1 equirectangular 3D textures (> 5 KB each)', () => {
    const texDir = path.join(appRoot, 'assets', 'textures');
    const expected = [
      'sun.jpg',
      'mercury.jpg',
      'venus.jpg',
      'earth.jpg',
      'mars.jpg',
      'jupiter.jpg',
      'saturn.jpg',
      'saturn_ring.png',
      'uranus.jpg',
      'neptune.jpg',
      'pluto.jpg',
    ];
    for (const file of expected) {
      const full = path.join(texDir, file);
      assert.ok(fs.existsSync(full), `Missing 3D texture: ${file}`);
      assert.ok(fs.statSync(full).size > 5000, `Texture too small: ${file}`);
    }
  });

  it('bundles all 10 refreshed 2D planet portraits (> 5 KB each)', () => {
    const dir = path.join(appRoot, 'assets', 'planets_v2');
    const expected = [
      'sun.png',
      'mercury.png',
      'venus.png',
      'earth.png',
      'mars.png',
      'jupiter.png',
      'saturn.png',
      'uranus.png',
      'neptune.png',
      'pluto.png',
    ];
    for (const file of expected) {
      const full = path.join(dir, file);
      assert.ok(fs.existsSync(full), `Missing planet portrait: ${file}`);
      assert.ok(fs.statSync(full).size > 5000, `Portrait too small: ${file}`);
    }
  });

  it('bundles all 5 Skeleton Assembly anatomical sprites (> 2 KB each)', () => {
    const dir = path.join(appRoot, 'assets', 'anatomy');
    const expected = [
      'xray_torso.png',
      'bone_skull.png',
      'bone_sternum.png',
      'bone_ribs.png',
      'bone_vertebrae.png',
    ];
    for (const file of expected) {
      const full = path.join(dir, file);
      assert.ok(fs.existsSync(full), `Missing anatomy sprite: ${file}`);
      assert.ok(fs.statSync(full).size > 2000, `Anatomy sprite too small: ${file}`);
    }
  });

  it('uses equirectangular textures and decay={0} sunlight in 3D viewers', () => {
    const solar3d = fs.readFileSync(path.join(appRoot, 'screens', 'SolarSystem3DScreen.tsx'), 'utf8');
    const viewer3d = fs.readFileSync(path.join(appRoot, 'components', 'Planet3DViewer.tsx'), 'utf8');
    assert.ok(solar3d.includes('EQUIRECTANGULAR_TEXTURES'), 'SolarSystem3DScreen must use EQUIRECTANGULAR_TEXTURES');
    assert.ok(solar3d.includes('decay={0}'), 'SolarSystem3DScreen must use decay={0} pointLight so outer planets are visible');
    assert.ok(viewer3d.includes('EQUIRECTANGULAR_TEXTURES'), 'Planet3DViewer must use EQUIRECTANGULAR_TEXTURES');
  });

  it('includes 40 distinct NASA gallery URLs and SafeNasaImage fallback in PlanetDetailScreen', () => {
    const src = fs.readFileSync(path.join(appRoot, 'screens', 'PlanetDetailScreen.tsx'), 'utf8');
    const urls = [...src.matchAll(/https:\/\/images-assets\.nasa\.gov\/image\/[^'"\s]+/g)].map((m) => m[0]);
    const uniqueUrls = new Set(urls);
    assert.equal(urls.length, 40, `Expected 40 NASA gallery URLs (4 per world), found ${urls.length}`);
    assert.equal(uniqueUrls.size, 40, 'NASA gallery URLs must be distinct');
    assert.ok(src.includes('SafeNasaImage') && src.includes('onError'), 'PlanetDetailScreen must include SafeNasaImage fallback');
  });

  it('centers HUD bars (maxWidth: 960) across all Anatomy Week 1-4 game screens', () => {
    const files = [
      'AnatomyTissueDefenseScreen.tsx',
      'AnatomySkeletonAssemblyScreen.tsx',
      'AnatomySystemOperatorScreen.tsx',
      'AnatomyActionPotentialScreen.tsx',
    ];
    for (const file of files) {
      const src = fs.readFileSync(path.join(appRoot, 'screens', file), 'utf8');
      assert.ok(src.includes('maxWidth: 960'), `${file} must center HUD and canvas with maxWidth: 960`);
    }
  });
});
