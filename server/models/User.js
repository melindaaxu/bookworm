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
  setResetCode: (id, code, expiresAt) => setReset.run(code, expiresAt, id),
  setPassword: (id, passwordHash) => setPassword.run(passwordHash, id),
  deleteAll: () => clearAll.run(),
  completeGuide: (id) => completeGuide.run(id),
};

export default User;