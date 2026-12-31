import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createAppDatabase } from '../src/db.ts';
import type { AppDatabase } from '../src/db.ts';
import { hashPin, isValidPin, isValidProfileName, verifyPin } from '../src/security.ts';
import { createApiServer } from '../src/server.ts';
import {
  clampStars,
  computeProgressStats,
  createDefaultProgress,
  sanitizeProgressSnapshot,
  sortLeaderboardEntries,
} from '../src/types.ts';
import type { LeaderboardEntry, ProgressSnapshot, PublicProfile } from '../src/types.ts';

function rawHttpRequest(
  baseUrl: string,
  method: string,
  requestPath: string,
  options?: {
    headers?: Record<string, string>;
    body?: string;
  }
): Promise<{ status: number; headers: http.IncomingHttpHeaders; body: string }> {
  const url = new URL(baseUrl);
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: url.hostname,
        port: url.port,
        method,
        path: requestPath,
        headers: options?.headers,
      },
      (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk: Buffer) => chunks.push(chunk));
        res.on('end', () => {
          resolve({
            status: res.statusCode ?? 0,
            headers: res.headers,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('error', reject);
    if (options?.body !== undefined) {
      req.write(options.body);
    }
    req.end();
  });
}

async function apiJson<T = Record<string, unknown>>(
  baseUrl: string,
  method: string,
  requestPath: string,
  options?: {
    headers?: Record<string, string>;
    body?: unknown;
  }
): Promise<{ status: number; headers: http.IncomingHttpHeaders; json: T }> {
  const headers: Record<string, string> = { ...(options?.headers ?? {}) };
  let body: string | undefined;
  if (options?.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }
  const res = await rawHttpRequest(baseUrl, method, requestPath, { headers, body });
  const json = (res.body ? JSON.parse(res.body) : {}) as T;
  return { status: res.status, headers: res.headers, json };
}

describe('security and pure helpers', () => {
  it('validates PINs and profile names', () => {
    assert.equal(isValidPin('1234'), true);
    assert.equal(isValidPin('0000'), true);
    assert.equal(isValidPin('123'), false);
    assert.equal(isValidPin('12345'), false);
    assert.equal(isValidPin('abcd'), false);
    assert.equal(isValidPin(''), false);
    assert.equal(isValidPin(1234), false);

    assert.equal(isValidProfileName('Alice'), true);
    assert.equal(isValidProfileName('  Bob  '), true);
    assert.equal(isValidProfileName(''), false);
    assert.equal(isValidProfileName('   '), false);
    assert.equal(isValidProfileName('a'.repeat(32)), true);
    assert.equal(isValidProfileName('a'.repeat(33)), false);
  });

  it('hashes and verifies PINs using timing-safe comparison', () => {
    const hashA = hashPin('2468');
    const hashB = hashPin('2468');
    assert.notEqual(hashA, hashB);
    assert.equal(verifyPin('2468', hashA), true);
    assert.equal(verifyPin('2469', hashA), false);
    assert.equal(verifyPin('2468', 'malformed'), false);
    assert.equal(verifyPin('2468', 'salt:zzzz'), false);
  });

  it('sanitizes snapshots, clamps stars, and computes stats matching core-logic', () => {
    assert.equal(clampStars(-5), 0);
    assert.equal(clampStars(2.4), 2);
    assert.equal(clampStars(2.6), 3);
    assert.equal(clampStars(99), 3);
    assert.equal(clampStars('invalid'), 0);

    const sanitized = sanitizeProgressSnapshot({
      exploredPlanets: ['mars', 'mars', 'jupiter', 123, ''],
      planetStars: { mars: 5, earth: -1, jupiter: 2 },
      completedAnatomyWeeks: [3, 1, 3, -2, 0],
      anatomyStars: { 1: 3, 3: 10, bad: 2 },
      levelStars: { 'space-1': 3, 'chem-1': 2, 'chem-2': 9, 'other-1': 3 },
      quizHistory: [
        {
          subject: 'astronomy',
          topic: 'mars',
          score: 9,
          total: 10,
          starsEarned: 99,
          date: '2026-01-01',
        },
        { subject: 'invalid', score: 1, total: 1, starsEarned: 1, date: '2026-01-01' },
      ],
      streakDays: 4.9,
      lastActiveDate: '2026-01-01',
      lastActivity: { screen: 'Planet', label: 'Mars', params: { id: 'mars' } },
      planetViewMode: '3d',
      totalStars: 99999,
      astronomyStars: 99999,
    });

    assert.deepEqual(sanitized.exploredPlanets, ['mars', 'jupiter']);
    assert.deepEqual(sanitized.planetStars, { mars: 3, earth: 0, jupiter: 2 });
    assert.deepEqual(sanitized.completedAnatomyWeeks, [1, 3]);
    assert.deepEqual(sanitized.anatomyStars, { 1: 3, 3: 3 });
    assert.deepEqual(sanitized.levelStars, { 'space-1': 3, 'chem-1': 2, 'chem-2': 3, 'other-1': 3 });
    assert.equal(sanitized.quizHistory.length, 1);
    assert.equal(sanitized.quizHistory[0].starsEarned, 3);
    assert.equal(sanitized.streakDays, 4);
    assert.equal(sanitized.planetViewMode, '3d');
    assert.equal('totalStars' in sanitized, false);

    const stats = computeProgressStats(sanitized);
    assert.deepEqual(stats, {
      astronomyStars: 8,
      anatomyStars: 6,
      chemistryStars: 5,
      totalStars: 19,
      streakDays: 4,
    });
  });

  it('sorts leaderboard entries with standard competition tie ranking', () => {
    const ranked = sortLeaderboardEntries([
      {
        profileId: '3',
        name: 'Charlie',
        avatar: 'cat',
        color: '#000',
        subject: 'chemistry',
        subjectStars: 6,
        astronomyStars: 0,
        anatomyStars: 0,
        chemistryStars: 6,
        totalStars: 10,
        streakDays: 2,
      },
      {
        profileId: '1',
        name: 'bella',
        avatar: 'dog',
        color: '#111',
        subject: 'chemistry',
        subjectStars: 6,
        astronomyStars: 0,
        anatomyStars: 0,
        chemistryStars: 6,
        totalStars: 12,
        streakDays: 1,
      },
      {
        profileId: '2',
        name: 'alex',
        avatar: 'owl',
        color: '#222',
        subject: 'chemistry',
        subjectStars: 3,
        astronomyStars: 0,
        anatomyStars: 0,
        chemistryStars: 3,
        totalStars: 3,
        streakDays: 5,
      },
    ]);

    assert.equal(ranked[0].name, 'bella');
    assert.equal(ranked[0].rank, 1);
    assert.equal(ranked[1].name, 'Charlie');
    assert.equal(ranked[1].rank, 1);
    assert.equal(ranked[2].name, 'alex');
    assert.equal(ranked[2].rank, 3);
  });
});

describe('API HTTP server integration', () => {
  const ADMIN_OVERRIDE = '9876';
  let tmpDir: string;
  let staticDir: string;
  let db: AppDatabase;
  let server: http.Server;
  let baseUrl: string;

  before(async () => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'learning-apps-api-test-'));
    staticDir = path.join(tmpDir, 'public');
    fs.mkdirSync(path.join(staticDir, '_expo', 'static'), { recursive: true });
    fs.mkdirSync(path.join(staticDir, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(tmpDir, 'secret.txt'), 'do-not-leak', 'utf8');
    fs.writeFileSync(path.join(staticDir, 'index.html'), '<html><body>SPA Home</body></html>', 'utf8');
    fs.writeFileSync(path.join(staticDir, '_expo', 'static', 'app.js'), 'console.log("app");', 'utf8');
    fs.writeFileSync(path.join(staticDir, 'assets', 'style.css'), 'body{color:black;}', 'utf8');
    fs.writeFileSync(path.join(staticDir, 'icon.png'), Buffer.from([137, 80, 78, 71]));

    db = createAppDatabase(':memory:');
    server = createApiServer({ db, staticDir, adminPinOverride: ADMIN_OVERRIDE });

    await new Promise<void>((resolve) => {
      server.listen(0, '127.0.0.1', () => resolve());
    });
    const addr = server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
    db.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  it('serves health endpoint and CORS headers', async () => {
    const res = await apiJson<{ ok: boolean; db: string; timestamp: string }>(
      baseUrl,
      'GET',
      '/api/health'
    );
    assert.equal(res.status, 200);
    assert.equal(res.json.ok, true);
    assert.equal(res.json.db, 'sqlite');
    assert.ok(typeof res.json.timestamp === 'string');
    assert.equal(res.headers['access-control-allow-origin'], '*');

    const preflight = await rawHttpRequest(baseUrl, 'OPTIONS', '/api/profiles');
    assert.equal(preflight.status, 204);
    assert.match(String(preflight.headers['access-control-allow-headers']), /X-Admin-Token/);
    assert.match(String(preflight.headers['access-control-allow-headers']), /X-Profile-Token/);
    assert.match(String(preflight.headers['access-control-allow-methods']), /PATCH/);
  });

  it('serves static files, SPA fallback, MIME types, cache headers, and blocks path traversal', async () => {
    const indexRes = await rawHttpRequest(baseUrl, 'GET', '/');
    assert.equal(indexRes.status, 200);
    assert.match(String(indexRes.headers['content-type']), /text\/html/);
    assert.equal(indexRes.headers['cache-control'], 'no-cache');
    assert.match(indexRes.body, /SPA Home/);

    const spaRes = await rawHttpRequest(baseUrl, 'GET', '/astronomy/mars');
    assert.equal(spaRes.status, 200);
    assert.match(String(spaRes.headers['content-type']), /text\/html/);
    assert.equal(spaRes.headers['cache-control'], 'no-cache');
    assert.match(spaRes.body, /SPA Home/);

    const jsRes = await rawHttpRequest(baseUrl, 'GET', '/_expo/static/app.js');
    assert.equal(jsRes.status, 200);
    assert.match(String(jsRes.headers['content-type']), /javascript/);
    assert.equal(jsRes.headers['cache-control'], 'public, max-age=31536000, immutable');

    const cssRes = await rawHttpRequest(baseUrl, 'GET', '/assets/style.css');
    assert.equal(cssRes.status, 200);
    assert.match(String(cssRes.headers['content-type']), /text\/css/);
    assert.equal(cssRes.headers['cache-control'], 'public, max-age=31536000, immutable');

    const headRes = await rawHttpRequest(baseUrl, 'HEAD', '/icon.png');
    assert.equal(headRes.status, 200);
    assert.match(String(headRes.headers['content-type']), /image\/png/);
    assert.equal(headRes.body, '');

    const missingAsset = await rawHttpRequest(baseUrl, 'GET', '/missing.js');
    assert.equal(missingAsset.status, 404);

    const traversal = await rawHttpRequest(baseUrl, 'GET', '/../secret.txt');
    assert.equal(traversal.status, 403);

    const encodedTraversal = await rawHttpRequest(baseUrl, 'GET', '/%2e%2e/secret.txt');
    assert.equal(encodedTraversal.status, 403);

    const unknownApi = await apiJson<{ error: string }>(baseUrl, 'GET', '/api/does-not-exist');
    assert.equal(unknownApi.status, 404);
  });

  it('handles body parsing errors and payload size limit', async () => {
    const badJson = await rawHttpRequest(baseUrl, 'POST', '/api/admin/login', {
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(badJson.status, 400);

    const oversized = await rawHttpRequest(baseUrl, 'POST', '/api/admin/login', {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pad: 'x'.repeat(520 * 1024) }),
    });
    assert.equal(oversized.status, 413);
  });

  it('runs full admin auth, profile management, progress sync, leaderboard, reset, and delete flows', async () => {
    // Initial state: no admin PIN configured
    const initialList = await apiJson<{ adminPinConfigured: boolean; profiles: PublicProfile[] }>(
      baseUrl,
      'GET',
      '/api/profiles'
    );
    assert.equal(initialList.status, 200);
    assert.equal(initialList.json.adminPinConfigured, false);
    assert.deepEqual(initialList.json.profiles, []);

    // Reject unauthorized admin mutation
    const unauthCreate = await apiJson(baseUrl, 'POST', '/api/admin/profiles', {
      body: { name: 'Nope', avatar: 'rocket', color: '#fff' },
    });
    assert.equal(unauthCreate.status, 401);

    // Reject invalid admin PIN setup
    const badSetup = await apiJson(baseUrl, 'POST', '/api/admin/setup', { body: { pin: '12ab' } });
    assert.equal(badSetup.status, 400);

    // First-time admin PIN setup
    const setup = await apiJson<{ token: string }>(baseUrl, 'POST', '/api/admin/setup', {
      body: { pin: '1234' },
    });
    assert.equal(setup.status, 201);
    assert.ok(setup.json.token.length >= 32);

    // Duplicate setup rejected
    const dupSetup = await apiJson(baseUrl, 'POST', '/api/admin/setup', { body: { pin: '5678' } });
    assert.equal(dupSetup.status, 409);

    // Wrong login rejected
    const badLogin = await apiJson(baseUrl, 'POST', '/api/admin/login', { body: { pin: '0000' } });
    assert.equal(badLogin.status, 401);

    // Recovery override login works
    const overrideLogin = await apiJson<{ token: string }>(baseUrl, 'POST', '/api/admin/login', {
      body: { pin: ADMIN_OVERRIDE },
    });
    assert.equal(overrideLogin.status, 200);
    assert.ok(overrideLogin.json.token.length >= 32);

    // Logout revokes token
    const logout = await apiJson(baseUrl, 'POST', '/api/admin/logout', {
      headers: { 'X-Admin-Token': overrideLogin.json.token },
    });
    assert.equal(logout.status, 200);

    const revokedUse = await apiJson(baseUrl, 'POST', '/api/admin/profiles', {
      headers: { 'X-Admin-Token': overrideLogin.json.token },
      body: { name: 'Ghost', avatar: 'star', color: '#000' },
    });
    assert.equal(revokedUse.status, 401);

    // Change admin PIN
    const adminToken = setup.json.token;
    const badPinChange = await apiJson(baseUrl, 'PUT', '/api/admin/pin', {
      headers: { 'X-Admin-Token': adminToken },
      body: { currentPin: '0000', newPin: '4321' },
    });
    assert.equal(badPinChange.status, 401);

    const goodPinChange = await apiJson(baseUrl, 'PUT', '/api/admin/pin', {
      headers: { 'X-Admin-Token': adminToken },
      body: { currentPin: '1234', newPin: '4321' },
    });
    assert.equal(goodPinChange.status, 200);

    const oldPinLogin = await apiJson(baseUrl, 'POST', '/api/admin/login', {
      body: { pin: '1234' },
    });
    assert.equal(oldPinLogin.status, 401);

    const newPinLogin = await apiJson<{ token: string }>(baseUrl, 'POST', '/api/admin/login', {
      body: { pin: '4321' },
    });
    assert.equal(newPinLogin.status, 200);

    // Create profiles (PIN-less and PIN-protected)
    const createLuna = await apiJson<{ profile: PublicProfile }>(
      baseUrl,
      'POST',
      '/api/admin/profiles',
      {
        headers: { 'X-Admin-Token': adminToken },
        body: { name: 'Luna', avatar: 'planet', color: '#4f46e5' },
      }
    );
    assert.equal(createLuna.status, 201);
    assert.equal(createLuna.json.profile.hasPin, false);
    const lunaId = createLuna.json.profile.id;

    // Duplicate name rejected (case-insensitive)
    const dupLuna = await apiJson(baseUrl, 'POST', '/api/admin/profiles', {
      headers: { 'X-Admin-Token': adminToken },
      body: { name: 'luna', avatar: 'star', color: '#000000' },
    });
    assert.equal(dupLuna.status, 409);

    const createOrion = await apiJson<{ profile: PublicProfile }>(
      baseUrl,
      'POST',
      '/api/admin/profiles',
      {
        headers: { 'X-Admin-Token': adminToken },
        body: { name: 'Orion', avatar: 'rocket', color: '#0ea5e9', pin: '1111' },
      }
    );
    assert.equal(createOrion.status, 201);
    assert.equal(createOrion.json.profile.hasPin, true);
    const orionId = createOrion.json.profile.id;

    const createNova = await apiJson<{ profile: PublicProfile }>(
      baseUrl,
      'POST',
      '/api/admin/profiles',
      {
        headers: { 'X-Admin-Token': adminToken },
        body: { name: 'Nova', avatar: 'atom', color: '#10b981' },
      }
    );
    assert.equal(createNova.status, 201);
    const novaId = createNova.json.profile.id;

    // Selecting PIN-less profile succeeds without PIN
    const selectLuna = await apiJson<{
      profile: PublicProfile;
      progress: ProgressSnapshot;
      token: string;
    }>(baseUrl, 'POST', `/api/profiles/${lunaId}/select`, { body: {} });
    assert.equal(selectLuna.status, 200);
    assert.ok(selectLuna.json.token.length >= 32);
    const lunaToken = selectLuna.json.token;

    // Selecting PIN-protected profile rejects missing/wrong PIN
    const selectOrionMissing = await apiJson(baseUrl, 'POST', `/api/profiles/${orionId}/select`, {
      body: {},
    });
    assert.equal(selectOrionMissing.status, 401);

    const selectOrionWrong = await apiJson(baseUrl, 'POST', `/api/profiles/${orionId}/select`, {
      body: { pin: '2222' },
    });
    assert.equal(selectOrionWrong.status, 401);

    const selectOrionOk = await apiJson<{
      profile: PublicProfile;
      progress: ProgressSnapshot;
      token: string;
    }>(baseUrl, 'POST', `/api/profiles/${orionId}/select`, { body: { pin: '1111' } });
    assert.equal(selectOrionOk.status, 200);
    const orionToken = selectOrionOk.json.token;

    const selectNova = await apiJson<{ token: string }>(
      baseUrl,
      'POST',
      `/api/profiles/${novaId}/select`,
      { body: {} }
    );
    assert.equal(selectNova.status, 200);
    const novaToken = selectNova.json.token;

    // GET progress access checks
    const lunaGetPublic = await apiJson(baseUrl, 'GET', `/api/profiles/${lunaId}/progress`);
    assert.equal(lunaGetPublic.status, 200);

    const orionGetNoToken = await apiJson(baseUrl, 'GET', `/api/profiles/${orionId}/progress`);
    assert.equal(orionGetNoToken.status, 401);

    const orionGetWrongToken = await apiJson(baseUrl, 'GET', `/api/profiles/${orionId}/progress`, {
      headers: { 'X-Profile-Token': lunaToken },
    });
    assert.equal(orionGetWrongToken.status, 401);

    const orionGetOwnToken = await apiJson(baseUrl, 'GET', `/api/profiles/${orionId}/progress`, {
      headers: { 'X-Profile-Token': orionToken },
    });
    assert.equal(orionGetOwnToken.status, 200);

    const orionGetAdminToken = await apiJson(baseUrl, 'GET', `/api/profiles/${orionId}/progress`, {
      headers: { 'X-Admin-Token': adminToken },
    });
    assert.equal(orionGetAdminToken.status, 200);

    // PUT progress access checks
    const putNoToken = await apiJson(baseUrl, 'PUT', `/api/profiles/${lunaId}/progress`, {
      body: { progress: createDefaultProgress() },
    });
    assert.equal(putNoToken.status, 401);

    const putOtherToken = await apiJson(baseUrl, 'PUT', `/api/profiles/${lunaId}/progress`, {
      headers: { 'X-Profile-Token': orionToken },
      body: { progress: createDefaultProgress() },
    });
    assert.equal(putOtherToken.status, 401);

    // Sync progress with spoofed values to verify server-side clamping and recomputation
    const lunaSave = await apiJson<{ profile: PublicProfile; progress: ProgressSnapshot }>(
      baseUrl,
      'PUT',
      `/api/profiles/${lunaId}/progress`,
      {
        headers: { 'X-Profile-Token': lunaToken },
        body: {
          progress: {
            exploredPlanets: ['mars', 'earth'],
            planetStars: { mars: 99, earth: 3 },
            completedAnatomyWeeks: [1],
            anatomyStars: { 1: 2 },
            levelStars: { 'space-1': 3, 'chem-1': 2 },
            quizHistory: [],
            streakDays: 4,
            lastActiveDate: '2026-06-01',
            lastActivity: null,
            planetViewMode: '3d',
            totalStars: 9999,
            astronomyStars: 9999,
          },
        },
      }
    );
    assert.equal(lunaSave.status, 200);
    // astronomy: 3 + 3 + 3 = 9, anatomy: 2, chemistry: 2, total: 13
    assert.equal(lunaSave.json.profile.astronomyStars, 9);
    assert.equal(lunaSave.json.profile.anatomyStars, 2);
    assert.equal(lunaSave.json.profile.chemistryStars, 2);
    assert.equal(lunaSave.json.profile.totalStars, 13);
    assert.equal(lunaSave.json.profile.streakDays, 4);
    assert.equal(lunaSave.json.progress.planetStars.mars, 3);

    // Orion: astronomy 9 (tied with Luna), anatomy 6, chemistry 0, total 15
    await apiJson(baseUrl, 'PUT', `/api/profiles/${orionId}/progress`, {
      headers: { 'X-Profile-Token': orionToken },
      body: {
        progress: {
          ...createDefaultProgress(),
          planetStars: { mars: 3, jupiter: 3, saturn: 3 },
          anatomyStars: { 1: 3, 2: 3 },
          streakDays: 2,
        },
      },
    });

    // Nova: astronomy 3, anatomy 0, chemistry 3, total 6
    await apiJson(baseUrl, 'PUT', `/api/profiles/${novaId}/progress`, {
      headers: { 'X-Profile-Token': novaToken },
      body: {
        progress: {
          ...createDefaultProgress(),
          levelStars: { 'space-1': 3, 'chem-1': 3 },
          streakDays: 1,
        },
      },
    });

    // Leaderboard: astronomy (Orion & Luna tied at 9 -> ranks 1, 1, 3; Orion ahead by totalStars)
    const astroBoard = await apiJson<{ subject: string; entries: LeaderboardEntry[] }>(
      baseUrl,
      'GET',
      '/api/leaderboard?subject=astronomy'
    );
    assert.equal(astroBoard.status, 200);
    assert.equal(astroBoard.json.subject, 'astronomy');
    assert.deepEqual(
      astroBoard.json.entries.map((e) => ({ name: e.name, rank: e.rank, stars: e.subjectStars })),
      [
        { name: 'Orion', rank: 1, stars: 9 },
        { name: 'Luna', rank: 1, stars: 9 },
        { name: 'Nova', rank: 3, stars: 3 },
      ]
    );

    // Leaderboard: anatomy
    const anatomyBoard = await apiJson<{ subject: string; entries: LeaderboardEntry[] }>(
      baseUrl,
      'GET',
      '/api/leaderboard?subject=anatomy'
    );
    assert.equal(anatomyBoard.json.entries[0].name, 'Orion');
    assert.equal(anatomyBoard.json.entries[0].subjectStars, 6);

    // Leaderboard: chemistry
    const chemBoard = await apiJson<{ subject: string; entries: LeaderboardEntry[] }>(
      baseUrl,
      'GET',
      '/api/leaderboard?subject=chemistry'
    );
    assert.equal(chemBoard.json.entries[0].name, 'Nova');
    assert.equal(chemBoard.json.entries[0].subjectStars, 3);

    // Leaderboard: invalid subject defaults to 'all'
    const allBoard = await apiJson<{ subject: string; entries: LeaderboardEntry[] }>(
      baseUrl,
      'GET',
      '/api/leaderboard?subject=unknown'
    );
    assert.equal(allBoard.json.subject, 'all');
    assert.deepEqual(
      allBoard.json.entries.map((e) => e.name),
      ['Orion', 'Luna', 'Nova']
    );

    // Update profile: keep PIN when omitted, rename, then clear PIN
    const patchKeepPin = await apiJson<{ profile: PublicProfile }>(
      baseUrl,
      'PATCH',
      `/api/admin/profiles/${orionId}`,
      {
        headers: { 'X-Admin-Token': adminToken },
        body: { name: 'Orion Jr', color: '#f97316' },
      }
    );
    assert.equal(patchKeepPin.status, 200);
    assert.equal(patchKeepPin.json.profile.name, 'Orion Jr');
    assert.equal(patchKeepPin.json.profile.color, '#f97316');
    assert.equal(patchKeepPin.json.profile.hasPin, true);

    const patchDuplicateName = await apiJson(baseUrl, 'PATCH', `/api/admin/profiles/${orionId}`, {
      headers: { 'X-Admin-Token': adminToken },
      body: { name: 'LUNA' },
    });
    assert.equal(patchDuplicateName.status, 409);

    const patchClearPin = await apiJson<{ profile: PublicProfile }>(
      baseUrl,
      'PATCH',
      `/api/admin/profiles/${orionId}`,
      {
        headers: { 'X-Admin-Token': adminToken },
        body: { pin: null },
      }
    );
    assert.equal(patchClearPin.status, 200);
    assert.equal(patchClearPin.json.profile.hasPin, false);

    // Orion Jr can now be selected without PIN
    const selectClearedPin = await apiJson(baseUrl, 'POST', `/api/profiles/${orionId}/select`, {
      body: {},
    });
    assert.equal(selectClearedPin.status, 200);

    // Set PIN on Luna
    const patchSetPin = await apiJson<{ profile: PublicProfile }>(
      baseUrl,
      'PATCH',
      `/api/admin/profiles/${lunaId}`,
      {
        headers: { 'X-Admin-Token': adminToken },
        body: { pin: '7777' },
      }
    );
    assert.equal(patchSetPin.status, 200);
    assert.equal(patchSetPin.json.profile.hasPin, true);

    // Reset profile progress back to 0 stars
    const resetRes = await apiJson<{ profile: PublicProfile; progress: ProgressSnapshot }>(
      baseUrl,
      'POST',
      `/api/admin/profiles/${lunaId}/reset`,
      { headers: { 'X-Admin-Token': adminToken } }
    );
    assert.equal(resetRes.status, 200);
    assert.equal(resetRes.json.profile.totalStars, 0);
    assert.equal(resetRes.json.profile.streakDays, 0);
    assert.deepEqual(resetRes.json.progress.planetStars, {});

    // Delete profile cascades progress & sessions
    const deleteRes = await apiJson<{ ok: boolean; id: string }>(
      baseUrl,
      'DELETE',
      `/api/admin/profiles/${novaId}`,
      { headers: { 'X-Admin-Token': adminToken } }
    );
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.json.ok, true);
    assert.equal(deleteRes.json.id, novaId);

    // Deleted profile returns 404 and old session token is gone
    const deletedProgress = await apiJson(baseUrl, 'PUT', `/api/profiles/${novaId}/progress`, {
      headers: { 'X-Profile-Token': novaToken },
      body: { progress: createDefaultProgress() },
    });
    assert.equal(deletedProgress.status, 404);
    assert.equal(db.getSession(novaToken), null);

    // Delete missing profile returns 404
    const deleteMissing = await apiJson(baseUrl, 'DELETE', `/api/admin/profiles/${novaId}`, {
      headers: { 'X-Admin-Token': adminToken },
    });
    assert.equal(deleteMissing.status, 404);
  });
});
