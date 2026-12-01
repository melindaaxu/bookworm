import db from '../db.js';

const create = db.prepare(
  'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)'
);
const byEmail = db.prepare('SELECT * FROM users WHERE email = ?');
// Includes password_hash for login; the column is COLLATE NOCASE, so case doesn't matter
const byUsername = db.prepare('SELECT * FROM users WHERE username = ?');
const byId = db.prepare(
  'SELECT id, username, email, bio, guide_done AS guideDone, created_at AS createdAt FROM users WHERE id = ?'
);
const publicByUsername = db.prepare(
  'SELECT username, bio, created_at AS createdAt FROM users WHERE username = ?'
);
// Usernames containing the search text 
const searchUsers = db.prepare(
  `SELECT username, bio FROM users
  WHERE username LIKE ? ESCAPE '\\'
  ORDER BY username LIMIT 20`
);
const idOf = db.prepare('SELECT id FROM users WHERE username = ?');
// A friendships row means "user_id follows friend_id"
const followingOf = db.prepare(
  `SELECT u.username, u.bio FROM friendships f
  JOIN users u ON u.id = f.friend_id
  WHERE f.user_id = ?
  ORDER BY u.username`
);
const followRow = db.prepare('SELECT 1 FROM friendships WHERE user_id = ? AND friend_id = ?');
const addFollow = db.prepare('INSERT INTO friendships (user_id, friend_id) VALUES (?, ?)');
const removeFollow = db.prepare('DELETE FROM friendships WHERE user_id = ? AND friend_id = ?');
const setReset = db.prepare(
  'UPDATE users SET reset_code = ?, reset_expires = ? WHERE id = ?'
);
const setPassword = db.prepare(
  'UPDATE users SET password_hash = ?, reset_code = NULL, reset_expires = NULL WHERE id = ?'
);
const clearAll = db.prepare('DELETE FROM users');

const completeGuide = db.prepare(
  'UPDATE users SET guide_done = 1 WHERE id = ?'
);

const User = {
  create({ username, email, passwordHash }) {
    const info = create.run(username.trim(), email.trim().toLowerCase(), passwordHash);
    return { id: Number(info.lastInsertRowid) };
  },
  findByEmail: (email) => byEmail.get(String(email).trim().toLowerCase()),
  findByUsername: (username) => byUsername.get(String(username).trim()),
  findById: (id) => byId.get(id),
  findPublicByUsername: (username) => publicByUsername.get(String(username).trim()),
  search(text) {
    // Escape % and _ so they're matched literally
    const safe = String(text).trim().replace(/[\\%_]/g, '\\$&');
    return searchUsers.all(`%${safe}%`);
  },
  idByUsername: (username) => idOf.get(String(username).trim())?.id,
  following: (userId) => followingOf.all(userId),
  isFollowing: (userId, targetId) => Boolean(followRow.get(userId, targetId)),
  follow: (userId, targetId) => addFollow.run(userId, targetId),
  unfollow: (userId, targetId) => removeFollow.run(userId, targetId).changes > 0,
  setResetCode: (id, code, expiresAt) => setReset.run(code, expiresAt, id),
  setPassword: (id, passwordHash) => setPassword.run(passwordHash, id),
  deleteAll: () => clearAll.run(),
  completeGuide: (id) => completeGuide.run(id),
};

export default User;