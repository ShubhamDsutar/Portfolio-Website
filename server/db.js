// SQLite through Node's own driver, so there's nothing native to compile.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function openDatabase(location) {
  if (location !== ':memory:') mkdirSync(path.dirname(location), { recursive: true });
  const db = new DatabaseSync(location);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, message TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('approved', 'pending', 'hidden')), created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS notes_status ON notes (status, id DESC);
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, kind TEXT NOT NULL, preferred_time TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL, is_read INTEGER NOT NULL DEFAULT 0, emailed INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, expires_at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS ai_usage (day TEXT PRIMARY KEY, answers INTEGER NOT NULL);
  `);
  // Each statement is compiled once, then reused.
  const compiled = new Map();
  const q = (sql) => { if (!compiled.has(sql)) compiled.set(sql, db.prepare(sql)); return compiled.get(sql); };
  const noteFields = 'id, name, message, status, created_at AS createdAt';
  const messageFields = 'id, name, email, kind, preferred_time AS preferredTime, message, is_read AS isRead, emailed, created_at AS createdAt';
  const day = () => new Date().toISOString().slice(0, 10);
  return {
    close: () => db.close(),
    notes: {
      add: ({ name, message, status }) => q(`INSERT INTO notes (name, message, status, created_at) VALUES (?, ?, ?, ?) RETURNING ${noteFields}`).get(name, message, status, new Date().toISOString()),
      isRepeat: (message) => Boolean(q('SELECT 1 FROM notes WHERE message = ? AND created_at > ?').get(message, new Date(Date.now() - 86400000).toISOString())),
      approved: () => q('SELECT id, name, message, created_at AS createdAt FROM notes WHERE status = ? ORDER BY id DESC LIMIT 60').all('approved'),
      all: () => q(`SELECT ${noteFields} FROM notes ORDER BY status = 'pending' DESC, id DESC LIMIT 300`).all(),
      setStatus: (id, status) => q('UPDATE notes SET status = ? WHERE id = ?').run(status, id).changes > 0,
      remove: (id) => q('DELETE FROM notes WHERE id = ?').run(id).changes > 0
    },
    messages: {
      add: (m) => q(`INSERT INTO messages (name, email, kind, preferred_time, message, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING ${messageFields}`).get(m.name, m.email, m.kind, m.when, m.message, new Date().toISOString()),
      markEmailed: (id) => q('UPDATE messages SET emailed = 1 WHERE id = ?').run(id),
      all: () => q(`SELECT ${messageFields} FROM messages ORDER BY id DESC LIMIT 300`).all(),
      setRead: (id, read) => q('UPDATE messages SET is_read = ? WHERE id = ?').run(read ? 1 : 0, id).changes > 0,
      remove: (id) => q('DELETE FROM messages WHERE id = ?').run(id).changes > 0
    },
    sessions: {
      add: (hash, expires) => { q('DELETE FROM sessions WHERE expires_at < ?').run(Date.now()); q('INSERT INTO sessions VALUES (?, ?)').run(hash, expires); },
      valid: (hash) => Boolean(q('SELECT 1 FROM sessions WHERE token_hash = ? AND expires_at > ?').get(hash, Date.now())),
      remove: (hash) => q('DELETE FROM sessions WHERE token_hash = ?').run(hash)
    },
    ai: {
      /** Claims one of today's answers; false once the daily limit is reached. */
      claim(limit) {
        if (limit <= 0) return false;
        return q('INSERT INTO ai_usage VALUES (?, 1) ON CONFLICT (day) DO UPDATE SET answers = answers + 1 WHERE answers < ?').run(day(), limit).changes > 0;
      }
    }
  };
}
