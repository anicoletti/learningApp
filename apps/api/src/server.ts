import fs from 'node:fs';
import http from 'node:http';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import type { AppDatabase } from './db.ts';
import { ApiError, parseLeaderboardSubject } from './types.ts';

const MAX_JSON_BODY_BYTES = 512 * 1024;

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Admin-Token, X-Profile-Token',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
};

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.map': 'application/json; charset=utf-8',
};

export interface ApiServerOptions {
  db: AppDatabase;
  staticDir?: string;
  adminPinOverride?: string;
}

function setCorsHeaders(res: ServerResponse): void {
  for (const [key, value] of Object.entries(CORS_HEADERS)) {
    res.setHeader(key, value);
  }
}

function sendJson(res: ServerResponse, status: number, payload: unknown): void {
  const body = JSON.stringify(payload);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Content-Length', Buffer.byteLength(body));
  res.end(body);
}

function getHeaderValue(req: IncomingMessage, name: string): string {
  const raw = req.headers[name.toLowerCase()];
  if (typeof raw === 'string') {
    return raw.trim();
  }
  if (Array.isArray(raw) && raw.length > 0) {
    return raw[0].trim();
  }
  return '';
}

function decodePathParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new ApiError(400, 'Invalid URL encoding');
  }
}

async function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return await new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let totalBytes = 0;
    let settled = false;

    req.on('data', (chunk: Buffer) => {
      if (settled) {
        return;
      }
      totalBytes += chunk.length;
      if (totalBytes > MAX_JSON_BODY_BYTES) {
        settled = true;
        req.pause();
        reject(new ApiError(413, 'Request body exceeds 512 KB limit'));
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (settled) {
        return;
      }
      settled = true;
      if (chunks.length === 0) {
        resolve({});
        return;
      }
      const raw = Buffer.concat(chunks).toString('utf8').trim();
      if (raw.length === 0) {
        resolve({});
        return;
      }
      try {
        const parsed: unknown = JSON.parse(raw);
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
          reject(new ApiError(400, 'JSON body must be an object'));
          return;
        }
        resolve(parsed as Record<string, unknown>);
      } catch {
        reject(new ApiError(400, 'Invalid JSON body'));
      }
    });

    req.on('error', (err) => {
      if (settled) {
        return;
      }
      settled = true;
      reject(err);
    });
  });
}

function getRawPathname(rawUrl: string): string {
  const qIndex = rawUrl.indexOf('?');
  const hIndex = rawUrl.indexOf('#');
  let endIndex = rawUrl.length;
  if (qIndex !== -1 && qIndex < endIndex) {
    endIndex = qIndex;
  }
  if (hIndex !== -1 && hIndex < endIndex) {
    endIndex = hIndex;
  }
  return rawUrl.slice(0, endIndex) || '/';
}

function getCacheControl(urlPath: string, filePath: string): string {
  const normalizedUrl = urlPath.replace(/\\/g, '/');
  if (normalizedUrl.startsWith('/_expo/static/') || normalizedUrl.startsWith('/assets/')) {
    return 'public, max-age=31536000, immutable';
  }
  if (path.extname(filePath).toLowerCase() === '.html') {
    return 'no-cache';
  }
  return 'public, max-age=3600';
}

function sendStaticFile(
  res: ServerResponse,
  method: string,
  filePath: string,
  urlPath: string,
  cacheControlOverride?: string
): void {
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] ?? 'application/octet-stream';
  const cacheControl = cacheControlOverride ?? getCacheControl(urlPath, filePath);

  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', stat.size);
  res.setHeader('Cache-Control', cacheControl);

  if (method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end('Internal server error');
  });
  stream.pipe(res);
}

function handleStaticRequest(
  req: IncomingMessage,
  res: ServerResponse,
  rawPathname: string,
  staticDir: string
): void {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Method not allowed');
    return;
  }

  let decodedPathname: string;
  try {
    decodedPathname = decodeURIComponent(rawPathname);
  } catch {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Bad request');
    return;
  }

  if (decodedPathname.includes('\0')) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Forbidden');
    return;
  }

  const rawSegments = decodedPathname.split(/[\\/]/);
  if (rawSegments.includes('..')) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Forbidden');
    return;
  }

  const resolvedRoot = path.resolve(staticDir);
  if (!fs.existsSync(resolvedRoot)) {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not found');
    return;
  }

  const relativeRequestPath = decodedPathname.replace(/^[/\\]+/, '');
  const candidatePath = path.resolve(resolvedRoot, relativeRequestPath);

  if (candidatePath !== resolvedRoot && !candidatePath.startsWith(resolvedRoot + path.sep)) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Forbidden');
    return;
  }

  try {
    if (fs.existsSync(candidatePath)) {
      const stat = fs.statSync(candidatePath);
      if (stat.isFile()) {
        sendStaticFile(res, method, candidatePath, decodedPathname);
        return;
      }
      if (stat.isDirectory()) {
        const dirIndex = path.join(candidatePath, 'index.html');
        if (fs.existsSync(dirIndex) && fs.statSync(dirIndex).isFile()) {
          sendStaticFile(res, method, dirIndex, decodedPathname, 'no-cache');
          return;
        }
      }
    }

    const ext = path.extname(decodedPathname);
    if (ext.length > 0) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.end('Not found');
      return;
    }

    const spaIndex = path.join(resolvedRoot, 'index.html');
    if (fs.existsSync(spaIndex) && fs.statSync(spaIndex).isFile()) {
      sendStaticFile(res, method, spaIndex, decodedPathname, 'no-cache');
      return;
    }

    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not found');
  } catch {
    res.statusCode = 500;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Internal server error');
  }
}

export function createApiServer(options: ApiServerOptions): http.Server {
  const { db, staticDir, adminPinOverride } = options;
  db.pruneExpiredSessions();

  function requireAdmin(req: IncomingMessage): string {
    const token = getHeaderValue(req, 'x-admin-token');
    const session = db.getSession(token);
    if (!session || session.kind !== 'admin') {
      throw new ApiError(401, 'Admin authentication required');
    }
    return token;
  }

  function hasProfileOrAdminAccess(req: IncomingMessage, profileId: string): boolean {
    const adminToken = getHeaderValue(req, 'x-admin-token');
    if (adminToken) {
      const adminSession = db.getSession(adminToken);
      if (adminSession && adminSession.kind === 'admin') {
        return true;
      }
    }
    const profileToken = getHeaderValue(req, 'x-profile-token');
    if (profileToken) {
      const profileSession = db.getSession(profileToken);
      if (profileSession && profileSession.kind === 'profile' && profileSession.profileId === profileId) {
        return true;
      }
    }
    return false;
  }

  async function handleApiRequest(
    req: IncomingMessage,
    res: ServerResponse,
    rawPathname: string,
    searchParams: URLSearchParams
  ): Promise<void> {
    setCorsHeaders(res);
    const method = (req.method ?? 'GET').toUpperCase();

    if (method === 'OPTIONS') {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (method === 'GET' && rawPathname === '/api/health') {
      sendJson(res, 200, {
        ok: true,
        db: 'sqlite',
        timestamp: new Date().toISOString(),
      });
      return;
    }

    if (method === 'GET' && rawPathname === '/api/profiles') {
      sendJson(res, 200, {
        adminPinConfigured: db.isAdminPinConfigured(),
        profiles: db.listProfiles(),
      });
      return;
    }

    if (method === 'GET' && rawPathname === '/api/leaderboard') {
      const subject = parseLeaderboardSubject(searchParams.get('subject'));
      sendJson(res, 200, {
        subject,
        entries: db.getLeaderboard(subject),
      });
      return;
    }

    const selectMatch = rawPathname.match(/^\/api\/profiles\/([^/]+)\/select$/);
    if (method === 'POST' && selectMatch) {
      const profileId = decodePathParam(selectMatch[1]);
      const profile = db.getProfileById(profileId);
      if (!profile) {
        throw new ApiError(404, 'Profile not found');
      }
      const body = await readJsonBody(req);
      const pin = typeof body.pin === 'string' ? body.pin : undefined;
      if (!db.verifyProfilePin(profileId, pin)) {
        throw new ApiError(401, 'Invalid profile PIN');
      }
      const progress = db.getProgress(profileId);
      const token = db.createSession('profile', profileId);
      sendJson(res, 200, { profile, progress, token });
      return;
    }

    const progressMatch = rawPathname.match(/^\/api\/profiles\/([^/]+)\/progress$/);
    if (progressMatch) {
      const profileId = decodePathParam(progressMatch[1]);
      if (method === 'GET') {
        const profile = db.getProfileById(profileId);
        if (!profile) {
          throw new ApiError(404, 'Profile not found');
        }
        if (profile.hasPin && !hasProfileOrAdminAccess(req, profileId)) {
          throw new ApiError(401, 'Profile authentication required');
        }
        const progress = db.getProgress(profileId);
        sendJson(res, 200, { profile, progress });
        return;
      }
      if (method === 'PUT') {
        const profile = db.getProfileById(profileId);
        if (!profile) {
          throw new ApiError(404, 'Profile not found');
        }
        if (!hasProfileOrAdminAccess(req, profileId)) {
          throw new ApiError(401, 'Profile authentication required');
        }
        const body = await readJsonBody(req);
        if (!Object.prototype.hasOwnProperty.call(body, 'progress')) {
          throw new ApiError(400, 'Request body must include a progress object');
        }
        const saved = db.saveProgress(profileId, body.progress);
        sendJson(res, 200, saved);
        return;
      }
    }

    if (method === 'POST' && rawPathname === '/api/admin/setup') {
      const body = await readJsonBody(req);
      const pin = typeof body.pin === 'string' ? body.pin : '';
      db.setupAdminPin(pin);
      const token = db.createSession('admin', null);
      sendJson(res, 201, { token });
      return;
    }

    if (method === 'POST' && rawPathname === '/api/admin/login') {
      const body = await readJsonBody(req);
      const pin = typeof body.pin === 'string' ? body.pin : '';
      if (!db.verifyAdminPin(pin, adminPinOverride)) {
        throw new ApiError(401, 'Invalid admin PIN');
      }
      const token = db.createSession('admin', null);
      sendJson(res, 200, { token });
      return;
    }

    if (method === 'POST' && rawPathname === '/api/admin/logout') {
      const token = getHeaderValue(req, 'x-admin-token');
      if (token) {
        db.revokeSession(token);
      }
      sendJson(res, 200, { ok: true });
      return;
    }

    if (method === 'PUT' && rawPathname === '/api/admin/pin') {
      requireAdmin(req);
      const body = await readJsonBody(req);
      const currentPin = typeof body.currentPin === 'string' ? body.currentPin : '';
      const newPin = typeof body.newPin === 'string' ? body.newPin : '';
      db.changeAdminPin(currentPin, newPin, adminPinOverride);
      sendJson(res, 200, { ok: true });
      return;
    }

    if (method === 'POST' && rawPathname === '/api/admin/profiles') {
      requireAdmin(req);
      const body = await readJsonBody(req);
      const profile = db.createProfile({
        name: typeof body.name === 'string' ? body.name : '',
        avatar: typeof body.avatar === 'string' ? body.avatar : '',
        color: typeof body.color === 'string' ? body.color : '',
        pin: body.pin === undefined ? undefined : (body.pin as string | null),
      });
      sendJson(res, 201, { profile });
      return;
    }

    const adminResetMatch = rawPathname.match(/^\/api\/admin\/profiles\/([^/]+)\/reset$/);
    if (method === 'POST' && adminResetMatch) {
      requireAdmin(req);
      const profileId = decodePathParam(adminResetMatch[1]);
      const result = db.resetProgress(profileId);
      sendJson(res, 200, result);
      return;
    }

    const adminProfileMatch = rawPathname.match(/^\/api\/admin\/profiles\/([^/]+)$/);
    if (adminProfileMatch) {
      const profileId = decodePathParam(adminProfileMatch[1]);
      if (method === 'PATCH') {
        requireAdmin(req);
        const body = await readJsonBody(req);
        const profile = db.updateProfile(profileId, {
          name: body.name !== undefined ? (body.name as string) : undefined,
          avatar: body.avatar !== undefined ? (body.avatar as string) : undefined,
          color: body.color !== undefined ? (body.color as string) : undefined,
          pin: body.pin !== undefined ? (body.pin as string | null) : undefined,
        });
        sendJson(res, 200, { profile });
        return;
      }
      if (method === 'DELETE') {
        requireAdmin(req);
        const deleted = db.deleteProfile(profileId);
        if (!deleted) {
          throw new ApiError(404, 'Profile not found');
        }
        sendJson(res, 200, { ok: true, id: profileId });
        return;
      }
    }

    sendJson(res, 404, { error: 'Not found' });
  }

  return http.createServer(async (req, res) => {
    const rawUrl = req.url ?? '/';
    const rawPathname = getRawPathname(rawUrl);

    if (rawPathname === '/api' || rawPathname.startsWith('/api/')) {
      try {
        const parsed = new URL(rawUrl, 'http://localhost');
        await handleApiRequest(req, res, rawPathname, parsed.searchParams);
      } catch (err) {
        if (err instanceof ApiError) {
          sendJson(res, err.status, { error: err.message });
          return;
        }
        console.error('Unhandled API error:', err);
        if (!res.headersSent) {
          sendJson(res, 500, { error: 'Internal server error' });
        } else {
          res.end();
        }
      }
      return;
    }

    if (staticDir) {
      handleStaticRequest(req, res, rawPathname, staticDir);
      return;
    }

    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('Not found');
  });
}
