import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

// Single shared connection, opened lazily on first use.
// Cached on globalThis so it survives hot-reload in dev.
const globalForDb = globalThis as unknown as { db?: Database.Database };

function createDb(): Database.Database {
  const dataDir = path.join(process.cwd(), "data");
  fs.mkdirSync(dataDir, { recursive: true });

  const db = new Database(path.join(dataDir, "locked-in.db"));
  db.pragma("busy_timeout = 5000");
  db.pragma("journal_mode = WAL");

  db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id         TEXT PRIMARY KEY,
      title      TEXT NOT NULL,
      priority   TEXT NOT NULL DEFAULT 'med' CHECK (priority IN ('low', 'med', 'high')),
      date       TEXT,
      done       INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS notes (
      id         TEXT PRIMARY KEY,
      title      TEXT NOT NULL DEFAULT '',
      content    TEXT NOT NULL DEFAULT '',
      "order"    INTEGER NOT NULL DEFAULT 0,
      color      TEXT NOT NULL DEFAULT 'default',
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS kv (
      key   TEXT PRIMARY KEY,
      value TEXT NOT NULL DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS focus_sessions (
      id           TEXT PRIMARY KEY,
      date         TEXT NOT NULL,   -- user's local yyyy-mm-dd, sent by the client
      duration     INTEGER NOT NULL, -- seconds
      completed_at INTEGER NOT NULL
    );
  `);

  return db;
}

export function getDb(): Database.Database {
  if (!globalForDb.db) globalForDb.db = createDb();
  return globalForDb.db;
}
