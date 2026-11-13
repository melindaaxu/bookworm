const rankingCols = db.prepare('PRAGMA table_info(rankings)').all();
if (rankingCols.length > 0 && !rankingCols.some((c) => c.name === 'position')) {
  db.exec('DROP TABLE rankings');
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
    user_id  INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id  INTEGER NOT NULL REFERENCES books(id) ON DELETE CASCADE,
    position INTEGER NOT NULL CHECK (position >= 1),   -- 1 = favorite
    PRIMARY KEY (user_id, book_id)
  );

  CREATE INDEX IF NOT EXISTS rankings_by_user ON rankings (user_id, position);
`);