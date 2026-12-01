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
    guide_done    INTEGER NOT NULL DEFAULT 0 CHECK (guide_done IN (0, 1)), -- 1 after the guide is dismissed or completed
    created_at    TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`);

// One-time upgrade for older versions of users table

const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
if (!userCols.includes('guide_done')){
  db.exec('ALTER TABLE users ADD COLUMN guide_done INTEGER NOT NULL DEFAULT 0 CHECK (guide_done IN (0, 1))');
}


// One-time upgrades for older versions of the rankings table
const rankingCols = db.prepare('PRAGMA table_info(rankings)').all().map((c) => c.name);
if (rankingCols.length > 0 && !rankingCols.includes('ranked_at')) {
  db.exec('DROP TABLE rankings'); // very old version (1-10 scores); only test data lived here
} else if (rankingCols.length > 0 && !rankingCols.includes('review')) {
  db.exec("ALTER TABLE rankings ADD COLUMN review TEXT NOT NULL DEFAULT ''"); // keeps your data
}

db.exec(`
  CREATE TABLE IF NOT EXISTS books (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    ol_key      TEXT UNIQUE,               -- Open Library id like OL45804W (NULL if added by hand)
    title       TEXT NOT NULL,
    author      TEXT NOT NULL DEFAULT '',
    year        INTEGER,
    cover_id    INTEGER,
    description TEXT NOT NULL DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS friendships (
    user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    friend_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, friend_id)
  );

  CREATE TABLE IF NOT EXISTS rankings (
    user_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id   INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    position  INTEGER NOT NULL CHECK (position >= 1),   -- 1 = favorite
    ranked_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%f', 'now')),
    sentiment TEXT CHECK (sentiment IN ('loved', 'fine', 'disliked')),   -- NULL if never reviewed
    review    TEXT NOT NULL DEFAULT '',
    PRIMARY KEY (user_id, book_id)
  );

  CREATE INDEX IF NOT EXISTS rankings_by_user ON rankings (user_id, position);
  CREATE INDEX IF NOT EXISTS rankings_by_time ON rankings (ranked_at);
`);

// Older databases: add the review columns without touching existing rankings
const cols = db.prepare('PRAGMA table_info(rankings)').all().map((c) => c.name);
if (!cols.includes('sentiment')) {
  db.exec(`ALTER TABLE rankings ADD COLUMN sentiment TEXT CHECK (sentiment IN ('loved', 'fine', 'disliked'))`);
}
if (!cols.includes('review')) {
  db.exec(`ALTER TABLE rankings ADD COLUMN review TEXT NOT NULL DEFAULT ''`);
}
export default db;
