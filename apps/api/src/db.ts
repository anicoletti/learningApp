import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import {
  generateSessionToken,
  hashPin,
  isValidPin,
  isValidProfileName,
  timingSafeEqualString,
  verifyPin,
} from './security.ts';
import {
  ApiError,
  computeProgressStats,
  createDefaultProgress,
  sanitizeProgressSnapshot,
  sortLeaderboardEntries,
} from './types.ts';
import type {
  LeaderboardEntry,
  LeaderboardSubject,
  ProgressSnapshot,
  PublicProfile,
} from './types.ts';

const ADMIN_PIN_KEY = 'admin_pin_hash';
const ADMIN_SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const PROFILE_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface SessionRecord {
  token: string;
  kind: 'admin' | 'profile';
  profileId: string | null;
  expiresAt: string;
}

export interface CreateProfileInput {
  name: string;
  avatar: string;
  color: string;
  pin?: string | null;
}

export interface UpdateProfileInput {
  name?: string;
  avatar?: string;
  color?: string;
  pin?: string | null;
}

export interface AppDatabase {
  isAdminPinConfigured(): boolean;
  setupAdminPin(pin: string): void;
  verifyAdminPin(pin: string, envOverridePin?: string): boolean;
  changeAdminPin(currentPin: string, newPin: string, envOverridePin?: string): void;
  createSession(kind: 'admin' | 'profile', profileId?: string | null, ttlMs?: number): string;
  getSession(token: string): SessionRecord | null;
  revokeSession(token: string): void;
  pruneExpiredSessions(): void;
  listProfiles(): PublicProfile[];
  getProfileById(id: string): PublicProfile | null;
  createProfile(input: CreateProfileInput): PublicProfile;
  updateProfile(id: string, input: UpdateProfileInput): PublicProfile;
  deleteProfile(id: string): boolean;
  getProgress(profileId: string): ProgressSnapshot | null;
  saveProgress(profileId: string, snapshot: unknown): { profile: PublicProfile; progress: ProgressSnapshot };
  resetProgress(profileId: string): { profile: PublicProfile; progress: ProgressSnapshot };
  getLeaderboard(subject: LeaderboardSubject): LeaderboardEntry[];
  verifyProfilePin(profileId: string, pin?: string): boolean;
  close(): void;
}

interface ProfileJoinRow {
  id: string;
  name: string;
  avatar: string;
  color: string;
  pin_hash: string | null;
  created_at: string;
  updated_at: string;
  astronomy_stars: number | null;
  anatomy_stars: number | null;
  chemistry_stars: number | null;
  total_stars: number | null;
  streak_days: number | null;
}

interface SessionRow {
  token: string;
  kind: string;
  profile_id: string | null;
  expires_at: string;
}

function mapProfileRow(row: ProfileJoinRow): PublicProfile {
  return {
    id: row.id,
    name: row.name,
    avatar: row.avatar,
    color: row.color,
    hasPin: row.pin_hash !== null && row.pin_hash.length > 0,
    astronomyStars: Number(row.astronomy_stars ?? 0),
    anatomyStars: Number(row.anatomy_stars ?? 0),
    chemistryStars: Number(row.chemistry_stars ?? 0),
    totalStars: Number(row.total_stars ?? 0),
    streakDays: Number(row.streak_days ?? 0),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function validateAvatar(value: unknown): string {
  if (typeof value !== 'string') {
    throw new ApiError(400, 'Avatar is required');
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 64) {
    throw new ApiError(400, 'Avatar must be between 1 and 64 characters');
  }
  return trimmed;
}

function validateColor(value: unknown): string {
  if (typeof value !== 'string') {
    throw new ApiError(400, 'Color is required');
  }
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 32) {
    throw new ApiError(400, 'Color must be between 1 and 32 characters');
  }
  return trimmed;
}

function isUniqueConstraintError(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    return false;
  }
  const message = (err as { message?: string }).message ?? '';
  return message.includes('UNIQUE constraint failed');
}

export function createAppDatabase(dbPath: string): AppDatabase {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(path.resolve(dbPath));
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      avatar TEXT NOT NULL,
      color TEXT NOT NULL,
      pin_hash TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS idx_profiles_name_lower ON profiles(LOWER(name));

    CREATE TABLE IF NOT EXISTS progress (
      profile_id TEXT PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
      snapshot_json TEXT NOT NULL,
      astronomy_stars INTEGER NOT NULL DEFAULT 0,
      anatomy_stars INTEGER NOT NULL DEFAULT 0,
      chemistry_stars INTEGER NOT NULL DEFAULT 0,
      total_stars INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      profile_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      expires_at TEXT NOT NULL
    );
  `);

  function runInTransaction<T>(fn: () => T): T {
    db.exec('BEGIN IMMEDIATE;');
    try {
      const result = fn();
      db.exec('COMMIT;');
      return result;
    } catch (err) {
      try {
        db.exec('ROLLBACK;');
      } catch {
        // Ignore rollback failure if transaction is already closed
      }
      throw err;
    }
  }

  const stmtGetSetting = db.prepare('SELECT value FROM app_settings WHERE key = ?');
  const stmtUpsertSetting = db.prepare(`
    INSERT INTO app_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET
      value = excluded.value,
      updated_at = excluded.updated_at
  `);

  const stmtInsertSession = db.prepare(`
    INSERT INTO sessions (token, kind, profile_id, expires_at)
    VALUES (?, ?, ?, ?)
  `);
  const stmtGetSession = db.prepare(`
    SELECT token, kind, profile_id, expires_at
    FROM sessions
    WHERE token = ?
  `);
  const stmtDeleteSession = db.prepare('DELETE FROM sessions WHERE token = ?');
  const stmtPruneSessions = db.prepare('DELETE FROM sessions WHERE expires_at <= ?');

  const profileSelectSql = `
    SELECT
      p.id,
      p.name,
      p.avatar,
      p.color,
      p.pin_hash,
      p.created_at,
      p.updated_at,
      pr.astronomy_stars,
      pr.anatomy_stars,
      pr.chemistry_stars,
      pr.total_stars,
      pr.streak_days
    FROM profiles p
    LEFT JOIN progress pr ON pr.profile_id = p.id
  `;

  const stmtListProfiles = db.prepare(`${profileSelectSql} ORDER BY LOWER(p.name) ASC`);
  const stmtGetProfile = db.prepare(`${profileSelectSql} WHERE p.id = ?`);
  const stmtGetProfilePinHash = db.prepare('SELECT pin_hash FROM profiles WHERE id = ?');
  const stmtFindProfileByNameLower = db.prepare('SELECT id FROM profiles WHERE LOWER(name) = LOWER(?)');
  const stmtFindOtherProfileByNameLower = db.prepare(
    'SELECT id FROM profiles WHERE LOWER(name) = LOWER(?) AND id != ?'
  );

  const stmtInsertProfile = db.prepare(`
    INSERT INTO profiles (id, name, avatar, color, pin_hash, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const stmtUpdateProfile = db.prepare(`
    UPDATE profiles
    SET name = ?, avatar = ?, color = ?, pin_hash = ?, updated_at = ?
    WHERE id = ?
  `);
  const stmtTouchProfileUpdatedAt = db.prepare('UPDATE profiles SET updated_at = ? WHERE id = ?');
  const stmtDeleteProfile = db.prepare('DELETE FROM profiles WHERE id = ?');

  const stmtGetProgress = db.prepare('SELECT snapshot_json FROM progress WHERE profile_id = ?');
  const stmtUpsertProgress = db.prepare(`
    INSERT INTO progress (
      profile_id,
      snapshot_json,
      astronomy_stars,
      anatomy_stars,
      chemistry_stars,
      total_stars,
      streak_days,
      updated_at
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(profile_id) DO UPDATE SET
      snapshot_json = excluded.snapshot_json,
      astronomy_stars = excluded.astronomy_stars,
      anatomy_stars = excluded.anatomy_stars,
      chemistry_stars = excluded.chemistry_stars,
      total_stars = excluded.total_stars,
      streak_days = excluded.streak_days,
      updated_at = excluded.updated_at
  `);

  function isAdminPinConfigured(): boolean {
    const row = stmtGetSetting.get(ADMIN_PIN_KEY) as { value: string } | undefined;
    return Boolean(row && row.value.length > 0);
  }

  function setupAdminPin(pin: string): void {
    if (isAdminPinConfigured()) {
      throw new ApiError(409, 'Admin PIN is already configured');
    }
    if (!isValidPin(pin)) {
      throw new ApiError(400, 'PIN must be exactly 4 digits');
    }
    const now = new Date().toISOString();
    stmtUpsertSetting.run(ADMIN_PIN_KEY, hashPin(pin), now);
  }

  function verifyAdminPin(pin: string, envOverridePin?: string): boolean {
    if (typeof pin !== 'string' || pin.length === 0) {
      return false;
    }
    if (typeof envOverridePin === 'string' && envOverridePin.length > 0) {
      if (timingSafeEqualString(pin, envOverridePin)) {
        return true;
      }
    }
    const row = stmtGetSetting.get(ADMIN_PIN_KEY) as { value: string } | undefined;
    if (!row || !row.value) {
      return false;
    }
    return verifyPin(pin, row.value);
  }

  function changeAdminPin(currentPin: string, newPin: string, envOverridePin?: string): void {
    if (!verifyAdminPin(currentPin, envOverridePin)) {
      throw new ApiError(401, 'Current PIN is incorrect');
    }
    if (!isValidPin(newPin)) {
      throw new ApiError(400, 'New PIN must be exactly 4 digits');
    }
    const now = new Date().toISOString();
    stmtUpsertSetting.run(ADMIN_PIN_KEY, hashPin(newPin), now);
  }

  function createSession(
    kind: 'admin' | 'profile',
    profileId: string | null = null,
    ttlMs?: number
  ): string {
    const token = generateSessionToken();
    const effectiveTtl = ttlMs ?? (kind === 'admin' ? ADMIN_SESSION_TTL_MS : PROFILE_SESSION_TTL_MS);
    const expiresAt = new Date(Date.now() + effectiveTtl).toISOString();
    stmtInsertSession.run(token, kind, profileId, expiresAt);
    return token;
  }

  function getSession(token: string): SessionRecord | null {
    if (typeof token !== 'string' || token.length === 0) {
      return null;
    }
    const row = stmtGetSession.get(token) as SessionRow | undefined;
    if (!row) {
      return null;
    }
    if (Date.parse(row.expires_at) <= Date.now()) {
      stmtDeleteSession.run(token);
      return null;
    }
    return {
      token: row.token,
      kind: row.kind === 'admin' ? 'admin' : 'profile',
      profileId: row.profile_id,
      expiresAt: row.expires_at,
    };
  }

  function revokeSession(token: string): void {
    if (typeof token !== 'string' || token.length === 0) {
      return;
    }
    stmtDeleteSession.run(token);
  }

  function pruneExpiredSessions(): void {
    stmtPruneSessions.run(new Date().toISOString());
  }

  function listProfiles(): PublicProfile[] {
    const rows = stmtListProfiles.all() as unknown as ProfileJoinRow[];
    return rows.map(mapProfileRow);
  }

  function getProfileById(id: string): PublicProfile | null {
    const row = stmtGetProfile.get(id) as unknown as ProfileJoinRow | undefined;
    if (!row) {
      return null;
    }
    return mapProfileRow(row);
  }

  function createProfile(input: CreateProfileInput): PublicProfile {
    if (!isValidProfileName(input.name)) {
      throw new ApiError(400, 'Profile name must be between 1 and 32 characters');
    }
    const name = input.name.trim();
    const avatar = validateAvatar(input.avatar);
    const color = validateColor(input.color);

    let pinHash: string | null = null;
    if (input.pin !== undefined && input.pin !== null) {
      if (!isValidPin(input.pin)) {
        throw new ApiError(400, 'PIN must be exactly 4 digits');
      }
      pinHash = hashPin(input.pin);
    }

    const existing = stmtFindProfileByNameLower.get(name) as { id: string } | undefined;
    if (existing) {
      throw new ApiError(409, 'A profile with that name already exists');
    }

    const id = randomUUID();
    const now = new Date().toISOString();
    const defaultProgress = createDefaultProgress();

    try {
      runInTransaction(() => {
        stmtInsertProfile.run(id, name, avatar, color, pinHash, now, now);
        stmtUpsertProgress.run(
          id,
          JSON.stringify(defaultProgress),
          0,
          0,
          0,
          0,
          0,
          now
        );
      });
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ApiError(409, 'A profile with that name already exists');
      }
      throw err;
    }

    const created = getProfileById(id);
    if (!created) {
      throw new ApiError(500, 'Failed to load created profile');
    }
    return created;
  }

  function updateProfile(id: string, input: UpdateProfileInput): PublicProfile {
    const existing = stmtGetProfile.get(id) as unknown as ProfileJoinRow | undefined;
    if (!existing) {
      throw new ApiError(404, 'Profile not found');
    }

    let nextName = existing.name;
    if (input.name !== undefined) {
      if (!isValidProfileName(input.name)) {
        throw new ApiError(400, 'Profile name must be between 1 and 32 characters');
      }
      nextName = input.name.trim();
      const duplicate = stmtFindOtherProfileByNameLower.get(nextName, id) as { id: string } | undefined;
      if (duplicate) {
        throw new ApiError(409, 'A profile with that name already exists');
      }
    }

    const nextAvatar = input.avatar !== undefined ? validateAvatar(input.avatar) : existing.avatar;
    const nextColor = input.color !== undefined ? validateColor(input.color) : existing.color;

    let nextPinHash = existing.pin_hash;
    if (input.pin !== undefined) {
      if (input.pin === null) {
        nextPinHash = null;
      } else if (typeof input.pin === 'string') {
        if (!isValidPin(input.pin)) {
          throw new ApiError(400, 'PIN must be exactly 4 digits');
        }
        nextPinHash = hashPin(input.pin);
      } else {
        throw new ApiError(400, 'PIN must be exactly 4 digits or null');
      }
    }

    const now = new Date().toISOString();
    try {
      stmtUpdateProfile.run(nextName, nextAvatar, nextColor, nextPinHash, now, id);
    } catch (err) {
      if (isUniqueConstraintError(err)) {
        throw new ApiError(409, 'A profile with that name already exists');
      }
      throw err;
    }

    const updated = getProfileById(id);
    if (!updated) {
      throw new ApiError(500, 'Failed to load updated profile');
    }
    return updated;
  }

  function deleteProfile(id: string): boolean {
    const result = stmtDeleteProfile.run(id);
    return Number(result.changes) > 0;
  }

  function getProgress(profileId: string): ProgressSnapshot | null {
    const profile = getProfileById(profileId);
    if (!profile) {
      return null;
    }
    const row = stmtGetProgress.get(profileId) as { snapshot_json: string } | undefined;
    if (!row) {
      return createDefaultProgress();
    }
    try {
      return sanitizeProgressSnapshot(JSON.parse(row.snapshot_json));
    } catch {
      return createDefaultProgress();
    }
  }

  function writeProgress(
    profileId: string,
    rawSnapshot: unknown
  ): { profile: PublicProfile; progress: ProgressSnapshot } {
    const existing = getProfileById(profileId);
    if (!existing) {
      throw new ApiError(404, 'Profile not found');
    }

    const progress = sanitizeProgressSnapshot(rawSnapshot);
    const stats = computeProgressStats(progress);
    const now = new Date().toISOString();

    runInTransaction(() => {
      stmtUpsertProgress.run(
        profileId,
        JSON.stringify(progress),
        stats.astronomyStars,
        stats.anatomyStars,
        stats.chemistryStars,
        stats.totalStars,
        stats.streakDays,
        now
      );
      stmtTouchProfileUpdatedAt.run(now, profileId);
    });

    const profile = getProfileById(profileId);
    if (!profile) {
      throw new ApiError(500, 'Failed to load updated profile');
    }
    return { profile, progress };
  }

  function saveProgress(
    profileId: string,
    snapshot: unknown
  ): { profile: PublicProfile; progress: ProgressSnapshot } {
    return writeProgress(profileId, snapshot);
  }

  function resetProgress(profileId: string): { profile: PublicProfile; progress: ProgressSnapshot } {
    return writeProgress(profileId, createDefaultProgress());
  }

  function getLeaderboard(subject: LeaderboardSubject): LeaderboardEntry[] {
    const profiles = listProfiles();
    const rawEntries = profiles.map((profile) => {
      let subjectStars = profile.totalStars;
      if (subject === 'astronomy') {
        subjectStars = profile.astronomyStars;
      } else if (subject === 'anatomy') {
        subjectStars = profile.anatomyStars;
      } else if (subject === 'chemistry') {
        subjectStars = profile.chemistryStars;
      }
      return {
        profileId: profile.id,
        name: profile.name,
        avatar: profile.avatar,
        color: profile.color,
        subject,
        subjectStars,
        astronomyStars: profile.astronomyStars,
        anatomyStars: profile.anatomyStars,
        chemistryStars: profile.chemistryStars,
        totalStars: profile.totalStars,
        streakDays: profile.streakDays,
      };
    });
    return sortLeaderboardEntries(rawEntries);
  }

  function verifyProfilePin(profileId: string, pin?: string): boolean {
    const row = stmtGetProfilePinHash.get(profileId) as { pin_hash: string | null } | undefined;
    if (!row) {
      return false;
    }
    if (row.pin_hash === null || row.pin_hash.length === 0) {
      return true;
    }
    if (typeof pin !== 'string') {
      return false;
    }
    return verifyPin(pin, row.pin_hash);
  }

  function close(): void {
    db.close();
  }

  return {
    isAdminPinConfigured,
    setupAdminPin,
    verifyAdminPin,
    changeAdminPin,
    createSession,
    getSession,
    revokeSession,
    pruneExpiredSessions,
    listProfiles,
    getProfileById,
    createProfile,
    updateProfile,
    deleteProfile,
    getProgress,
    saveProgress,
    resetProgress,
    getLeaderboard,
    verifyProfilePin,
    close,
  };
}
