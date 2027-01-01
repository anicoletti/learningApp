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

  it('configures Sol branding in app.json and dynamic document.title in App.tsx', () => {
    const appJson = JSON.parse(fs.readFileSync(path.join(appRoot, 'app.json'), 'utf8'));
    assert.equal(appJson.expo.name, "Sol's Science Hub");
    assert.equal(appJson.expo.web.name, "Sol's Science Hub");
    const appTsx = fs.readFileSync(path.join(appRoot, 'App.tsx'), 'utf8');
    assert.ok(appTsx.includes('document.title'), 'App.tsx must sync document.title on web');
  });

  it('bundles all 6 illustrated Sol and subject sprites (> 1 KB each)', () => {
    const sharedDir = path.resolve(appRoot, '..', '..', 'packages', 'shared-ui', 'assets');
    const spriteDir = path.join(appRoot, 'assets', 'sprites');
    for (const file of ['sol_default.png', 'sol_anatomy.png', 'sol_mark.png']) {
      const full = path.join(sharedDir, file);
      assert.ok(fs.existsSync(full), `Missing shared-ui sprite: ${file}`);
      assert.ok(fs.statSync(full).size > 1000, `Sprite too small: ${file}`);
    }
    for (const file of ['subject_astronomy.png', 'subject_anatomy.png', 'subject_chemistry.png']) {
      const full = path.join(spriteDir, file);
      assert.ok(fs.existsSync(full), `Missing subject sprite: ${file}`);
      assert.ok(fs.statSync(full).size > 1000, `Sprite too small: ${file}`);
    }
  });

  it('guards Tissue Defense against Phaser Group.add velocity reset regression', () => {
    const src = fs.readFileSync(path.join(appRoot, 'screens', 'AnatomyTissueDefenseScreen.tsx'), 'utf8');
    const addEnemyIdx = src.indexOf('this.enemies.add(c)');
    const setVelIdx = src.indexOf('c.body.setVelocityX(c.speed)');
    assert.ok(addEnemyIdx !== -1 && setVelIdx !== -1 && addEnemyIdx < setVelIdx, 'Must call enemies.add(c) BEFORE setVelocityX');

    const addBulletIdx = src.indexOf('this.bullets.add(bullet)');
    const moveObjIdx = src.indexOf('this.physics.moveToObject(bullet');
    assert.ok(addBulletIdx !== -1 && moveObjIdx !== -1 && addBulletIdx < moveObjIdx, 'Must call bullets.add(bullet) BEFORE moveToObject');
  });

  it('enforces persistent 2D/3D planet view mode, single-line tabs/toolbar, and constellation Night Sky dome', () => {
    const planetDetail = fs.readFileSync(path.join(appRoot, 'screens', 'PlanetDetailScreen.tsx'), 'utf8');
    assert.ok(planetDetail.includes('planetViewMode'), 'PlanetDetailScreen must read planetViewMode from store');
    assert.equal(planetDetail.includes("setViewMode('2d')"), false, 'PlanetDetailScreen must not reset view mode to 2d');
    assert.ok(planetDetail.includes("flexWrap: 'nowrap'"), 'PlanetDetailScreen tabs must stay single-line');

    const solar3d = fs.readFileSync(path.join(appRoot, 'screens', 'SolarSystem3DScreen.tsx'), 'utf8');
    assert.ok(solar3d.includes("flexWrap: 'nowrap'"), 'SolarSystem3DScreen toolbar must stay single-line');

    const nightSky = fs.readFileSync(path.join(appRoot, 'screens', 'NightSkyScreen.tsx'), 'utf8');
    for (const c of ['Ursa Major', 'Orion', 'Cassiopeia', 'radialGradient']) {
      assert.ok(nightSky.includes(c), `NightSkyScreen must include ${c}`);
    }
    assert.equal(nightSky.includes('markerHalo'), false, 'NightSkyScreen must render borderless floating planets without markerHalo');
  });

  it('bundles all 45 Weeks 5-12 anatomy_v2 PNG sprites and 4 unified animated 2D stage components', () => {
    const v2Dir = path.join(appRoot, 'assets', 'anatomy_v2');
    assert.ok(fs.existsSync(v2Dir), 'Missing assets/anatomy_v2 directory');
    const pngs = fs.readdirSync(v2Dir).filter((f) => f.endsWith('.png'));
    assert.ok(pngs.length >= 45, `Expected at least 45 anatomy_v2 sprites, found ${pngs.length}`);
    for (const file of pngs) {
      const size = fs.statSync(path.join(v2Dir, file)).size;
      assert.ok(size > 1000, `anatomy_v2 sprite too small: ${file} (${size} bytes)`);
    }

    const stagesDir = path.join(appRoot, 'components', 'anatomy');
    const stageFiles = [
      'CutawayPipelineStage.tsx',
      'ConveyorSorterStage.tsx',
      'VesselRouterStage.tsx',
      'BloodstreamExpressStage.tsx',
    ];
    for (const file of stageFiles) {
      const full = path.join(stagesDir, file);
      assert.ok(fs.existsSync(full), `Missing unified 2D stage component: ${file}`);
      const content = fs.readFileSync(full, 'utf8');
      assert.equal(content.includes('useNativeDriver: true'), false, `${file} must use useNativeDriver: false for web compatibility`);
      assert.equal(content.includes('\u2014'), false, `${file} must not contain em-dashes`);
    }

    const arcadeSrc = fs.readFileSync(path.join(appRoot, 'screens', 'AnatomyArcadeScreen.tsx'), 'utf8');
    assert.ok(arcadeSrc.includes('maxWidth: 960'), 'AnatomyArcadeScreen must center HUD and playfield with maxWidth: 960');
    for (const comp of ['CutawayPipelineStage', 'ConveyorSorterStage', 'VesselRouterStage', 'BloodstreamExpressStage']) {
      assert.ok(arcadeSrc.includes(comp), `AnatomyArcadeScreen must wire ${comp}`);
    }
  });
});
