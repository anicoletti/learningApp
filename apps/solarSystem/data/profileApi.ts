import { Platform } from 'react-native';
import type {
  LeaderboardEntry,
  LeaderboardSubject,
  ProgressSnapshot,
  PublicProfile,
} from 'core-logic';

const SESSION_STORAGE_KEY = 'sols_science_hub_active_session_v1';

export interface SavedProfileSession {
  profileId: string;
  profileToken: string;
}

export interface ProfilesResponse {
  adminPinConfigured: boolean;
  profiles: PublicProfile[];
}

export interface SelectProfileResponse {
  profile: PublicProfile;
  progress: ProgressSnapshot;
  token: string;
}

export interface ProfileProgressResponse {
  profile: PublicProfile;
  progress: ProgressSnapshot;
}

export interface LeaderboardResponse {
  subject: LeaderboardSubject;
  entries: LeaderboardEntry[];
}

export interface ProfileInput {
  name: string;
  avatar: string;
  color: string;
  pin?: string | null;
}

export interface ProfileUpdateInput {
  name?: string;
  avatar?: string;
  color?: string;
  pin?: string | null;
}

export class ApiRequestError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
  }
}

export function getApiBaseUrl(): string {
  if (Platform.OS === 'web') {
    return '';
  }
  const envUrl =
    typeof process !== 'undefined' && process.env ? process.env.EXPO_PUBLIC_API_URL : undefined;
  return (envUrl || 'http://10.17.30.12:3002').replace(/\/+$/, '');
}

let memorySession: SavedProfileSession | null = null;

function getWebStorage(): {
  getItem: (k: string) => string | null;
  setItem: (k: string, v: string) => void;
  removeItem: (k: string) => void;
} | null {
  try {
    const g = globalThis as unknown as {
      localStorage?: {
        getItem: (k: string) => string | null;
        setItem: (k: string, v: string) => void;
        removeItem: (k: string) => void;
      };
    };
    if (g?.localStorage && typeof g.localStorage.getItem === 'function') {
      return g.localStorage;
    }
  } catch {
    // Ignore restricted storage environments
  }
  return null;
}

export function loadSavedProfileSession(): SavedProfileSession | null {
  const storage = getWebStorage();
  if (!storage) {
    return memorySession;
  }
  try {
    const raw = storage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedProfileSession>;
    if (
      typeof parsed.profileId === 'string' &&
      parsed.profileId.length > 0 &&
      typeof parsed.profileToken === 'string' &&
      parsed.profileToken.length > 0
    ) {
      return { profileId: parsed.profileId, profileToken: parsed.profileToken };
    }
    return null;
  } catch {
    return null;
  }
}

export function saveProfileSession(session: SavedProfileSession | null): void {
  memorySession = session;
  const storage = getWebStorage();
  if (!storage) return;
  try {
    if (!session) {
      storage.removeItem(SESSION_STORAGE_KEY);
    } else {
      storage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage errors
  }
}

async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    adminToken?: string | null;
    profileToken?: string | null;
  } = {}
): Promise<T> {
  const base = getApiBaseUrl();
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (options.adminToken) {
    headers['X-Admin-Token'] = options.adminToken;
  }
  if (options.profileToken) {
    headers['X-Profile-Token'] = options.profileToken;
  }

  let response: Response;
  try {
    response = await fetch(`${base}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch (err) {
    throw new ApiRequestError(
      0,
      err instanceof Error ? `Network unavailable: ${err.message}` : 'Network unavailable'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await response.json() : null;

  if (!response.ok) {
    const message =
      data && typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`;
    throw new ApiRequestError(response.status, message);
  }

  return data as T;
}

export function fetchProfiles(): Promise<ProfilesResponse> {
  return apiRequest<ProfilesResponse>('/api/profiles');
}

export function selectProfile(
  profileId: string,
  pin?: string
): Promise<SelectProfileResponse> {
  return apiRequest<SelectProfileResponse>(
    `/api/profiles/${encodeURIComponent(profileId)}/select`,
    {
      method: 'POST',
      body: pin ? { pin } : {},
    }
  );
}

export function fetchProfileProgress(
  profileId: string,
  profileToken?: string | null,
  adminToken?: string | null
): Promise<ProfileProgressResponse> {
  return apiRequest<ProfileProgressResponse>(
    `/api/profiles/${encodeURIComponent(profileId)}/progress`,
    {
      method: 'GET',
      profileToken,
      adminToken,
    }
  );
}

export function saveProfileProgress(
  profileId: string,
  progress: ProgressSnapshot,
  profileToken: string | null,
  adminToken?: string | null
): Promise<ProfileProgressResponse> {
  return apiRequest<ProfileProgressResponse>(
    `/api/profiles/${encodeURIComponent(profileId)}/progress`,
    {
      method: 'PUT',
      body: { progress },
      profileToken,
      adminToken,
    }
  );
}

export function fetchLeaderboard(
  subject: LeaderboardSubject = 'all'
): Promise<LeaderboardResponse> {
  return apiRequest<LeaderboardResponse>(
    `/api/leaderboard?subject=${encodeURIComponent(subject)}`
  );
}

export function setupAdminPin(pin: string): Promise<{ token: string }> {
  return apiRequest<{ token: string }>('/api/admin/setup', {
    method: 'POST',
    body: { pin },
  });
}

export function loginAdminPin(pin: string): Promise<{ token: string }> {
  return apiRequest<{ token: string }>('/api/admin/login', {
    method: 'POST',
    body: { pin },
  });
}

export function logoutAdmin(adminToken: string): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/api/admin/logout', {
    method: 'POST',
    adminToken,
  });
}

export function changeAdminPin(
  adminToken: string,
  currentPin: string,
  newPin: string
): Promise<{ ok: boolean }> {
  return apiRequest<{ ok: boolean }>('/api/admin/pin', {
    method: 'PUT',
    body: { currentPin, newPin },
    adminToken,
  });
}

export function createLearnerProfile(
  adminToken: string,
  input: ProfileInput
): Promise<{ profile: PublicProfile }> {
  return apiRequest<{ profile: PublicProfile }>('/api/admin/profiles', {
    method: 'POST',
    body: input,
    adminToken,
  });
}

export function updateLearnerProfile(
  adminToken: string,
  profileId: string,
  input: ProfileUpdateInput
): Promise<{ profile: PublicProfile }> {
  return apiRequest<{ profile: PublicProfile }>(
    `/api/admin/profiles/${encodeURIComponent(profileId)}`,
    {
      method: 'PATCH',
      body: input,
      adminToken,
    }
  );
}

export function resetLearnerProgress(
  adminToken: string,
  profileId: string
): Promise<ProfileProgressResponse> {
  return apiRequest<ProfileProgressResponse>(
    `/api/admin/profiles/${encodeURIComponent(profileId)}/reset`,
    {
      method: 'POST',
      adminToken,
    }
  );
}

export function deleteLearnerProfile(
  adminToken: string,
  profileId: string
): Promise<{ ok: boolean; id: string }> {
  return apiRequest<{ ok: boolean; id: string }>(
    `/api/admin/profiles/${encodeURIComponent(profileId)}`,
    {
      method: 'DELETE',
      adminToken,
    }
  );
}

// Debounced progress sync queue to keep API traffic light while guaranteeing flushes
type SyncSuccessCallback = (res: ProfileProgressResponse) => void;
type SyncErrorCallback = (err: unknown) => void;

interface PendingSync {
  profileId: string;
  profileToken: string;
  snapshot: ProgressSnapshot;
  onSuccess?: SyncSuccessCallback;
  onError?: SyncErrorCallback;
}

let pendingSync: PendingSync | null = null;
let syncTimer: ReturnType<typeof setTimeout> | null = null;

export function queueProgressSync(
  profileId: string,
  profileToken: string,
  snapshot: ProgressSnapshot,
  onSuccess?: SyncSuccessCallback,
  onError?: SyncErrorCallback
): void {
  pendingSync = { profileId, profileToken, snapshot, onSuccess, onError };
  if (syncTimer) {
    clearTimeout(syncTimer);
  }
  syncTimer = setTimeout(() => {
    void flushPendingSync();
  }, 350);
}

export async function flushPendingSync(): Promise<void> {
  if (syncTimer) {
    clearTimeout(syncTimer);
    syncTimer = null;
  }
  const job = pendingSync;
  pendingSync = null;
  if (!job) return;

  try {
    const res = await saveProfileProgress(job.profileId, job.snapshot, job.profileToken);
    job.onSuccess?.(res);
  } catch (err) {
    job.onError?.(err);
  }
}

export function clearPendingSync(): void {
  if (syncTimer) {
    clearTimeout(syncTimer);
    syncTimer = null;
  }
  pendingSync = null;
}
