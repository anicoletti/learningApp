import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(__dirname, '..');

describe('multi-user profiles, manager, and leaderboard UI wiring', () => {
  it('wires ProfilePicker, Leaderboard, and ProfileManager screens in App.tsx', () => {
    const appSource = fs.readFileSync(path.join(appRoot, 'App.tsx'), 'utf8');
    for (const screen of ['ProfilePicker', 'Leaderboard', 'ProfileManager']) {
      assert.ok(
        appSource.includes(`case '${screen}':`),
        `Expected App.tsx switch case for ${screen}`
      );
      assert.ok(
        fs.existsSync(path.join(appRoot, 'screens', `${screen}Screen.tsx`)),
        `Missing screen file ${screen}Screen.tsx`
      );
    }
    assert.ok(
      appSource.includes('registerProgressSyncHandler'),
      'Expected App.tsx to register cloud progress sync handler'
    );
    assert.ok(
      fs.existsSync(path.join(appRoot, 'components', 'PinPadModal.tsx')),
      'Missing PinPadModal component'
    );
  });

  it('keeps profileApi endpoints aligned with the apps/api REST contract', () => {
    const apiClient = fs.readFileSync(path.join(appRoot, 'data', 'profileApi.ts'), 'utf8');
    const requiredPaths = [
      '/api/profiles',
      '/select',
      '/progress',
      '/api/leaderboard?subject=',
      '/api/admin/setup',
      '/api/admin/login',
      '/api/admin/logout',
      '/api/admin/pin',
      '/api/admin/profiles',
      '/reset',
    ];
    for (const p of requiredPaths) {
      assert.ok(apiClient.includes(p), `profileApi.ts missing endpoint fragment: ${p}`);
    }
    assert.ok(apiClient.includes('X-Admin-Token'), 'profileApi.ts must send X-Admin-Token header');
    assert.ok(apiClient.includes('X-Profile-Token'), 'profileApi.ts must send X-Profile-Token header');
  });

  it('includes no legacy duplicate back buttons in new profile screens', () => {
    for (const file of ['ProfilePickerScreen.tsx', 'LeaderboardScreen.tsx', 'ProfileManagerScreen.tsx']) {
      const content = fs.readFileSync(path.join(appRoot, 'screens', file), 'utf8');
      assert.equal(content.includes('>← Back<'), false, `${file} should not render duplicate Back button`);
      assert.equal(content.includes('\u2014'), false, `${file} must not contain em-dashes`);
    }
  });
});
