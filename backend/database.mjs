import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const schema = [
  'CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value INTEGER NOT NULL)',
  "INSERT OR IGNORE INTO settings VALUES ('registration_open',1)",
  `CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE COLLATE NOCASE, name TEXT NOT NULL,
    password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'student' CHECK(role IN ('student','admin')),
    disabled INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, last_login INTEGER NOT NULL,
    progress TEXT NOT NULL DEFAULT '{}', best INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0
  )`,
  'CREATE INDEX IF NOT EXISTS users_created ON users(created_at DESC, id)',
  `CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id), expires INTEGER NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id)',
  'CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires)',
  `CREATE TABLE IF NOT EXISTS visits (
    day TEXT NOT NULL, browser TEXT NOT NULL, views INTEGER NOT NULL, PRIMARY KEY(day, browser)
  )`,
  `CREATE TABLE IF NOT EXISTS auth_limits (
    bucket TEXT PRIMARY KEY, hits INTEGER NOT NULL, expires INTEGER NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS limits_expiry ON auth_limits(expires)',
  `CREATE TABLE IF NOT EXISTS progress_receipts (
    user_id TEXT NOT NULL REFERENCES users(id), change_id TEXT NOT NULL, PRIMARY KEY(user_id, change_id)
  )`,
];

let opening;
async function open() {
  let url = process.env.TURSO_DATABASE_URL;
  let client;
  if (url) {
    if (!['libsql:', 'https:'].includes(new URL(url).protocol) || !process.env.TURSO_AUTH_TOKEN) {
      throw new Error('Remote database configuration is incomplete');
    }
    const { createClient } = await import('@libsql/client/web');
    client = createClient({ url:url.replace(/^libsql:/i,'https:'), authToken:process.env.TURSO_AUTH_TOKEN });
  } else {
    if (process.env.VERCEL || process.env.NODE_ENV === 'production') throw new Error('Production database is not configured');
    const directory = resolve(process.env.ACADEMY_DATA_DIR || '.data');
    await mkdir(directory, { recursive: true });
    const { createClient } = await import('@libsql/client');
    client = createClient({ url: pathToFileURL(resolve(directory, 'academy.sqlite')).href });
    await client.execute('PRAGMA journal_mode=WAL');
  }
  try {
    await client.batch(schema, 'write');
    return client;
  } catch (error) {
    client.close();
    throw error;
  }
}

export function database() {
  return opening ??= open().catch(error => { opening = undefined; throw error; });
}
export const sql = (sql, ...args) => ({ sql, args });
export const now = () => Math.floor(Date.now() / 1000);
