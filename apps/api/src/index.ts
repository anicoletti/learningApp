import { createAppDatabase } from './db.ts';
import { createApiServer } from './server.ts';

function parsePort(raw: string | undefined): number {
  const parsed = Number(raw ?? '80');
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 65535) {
    return 80;
  }
  return parsed;
}

const port = parsePort(process.env.PORT);
const dbPath = process.env.DB_PATH || '/data/sols-science-hub.db';
const staticDir = process.env.STATIC_DIR || '/app/public';
const adminPinOverride = process.env.ADMIN_PIN || undefined;

const db = createAppDatabase(dbPath);
const server = createApiServer({ db, staticDir, adminPinOverride });

let shuttingDown = false;

function shutdown(signal: string): void {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;
  console.log(`Received ${signal}, shutting down...`);
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

server.listen(port, '0.0.0.0', () => {
  console.log(`API server listening on http://0.0.0.0:${port}`);
});
