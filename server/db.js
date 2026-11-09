import Database from 'better-sqlite3';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const db = new Database(process.env.DB_FILE || path.join(here, 'bookworm.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Creates the table the first time the server starts
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE COLLATE NOCASE,
    email         TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    bio           TEXT NOT NULL DEFAULT '',
    reset_code    TEXT,
    reset_expires INTEGER,
    created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

export default db;