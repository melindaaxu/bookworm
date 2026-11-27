import { Router } from 'express';
import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import User from '../models/User.js';
import { makeToken } from '../middleware/auth.js';

const router = Router();

router.post('/signup', async (req, res) => {
  const { username, email, password } = req.body;
  if (!username || !email || !password || String(password).length < 8) {
    return res
      .status(400)
      .json({ error: 'Username, email, and a password of 8+ characters are required.' });
  }
  try {
    const passwordHash = await bcrypt.hash(String(password), 12);
    const user = User.create({
      username: String(username),
      email: String(email),
      passwordHash,
    });
    res.status(201).json({ token: makeToken(user) });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Username or email already taken.' });
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const username = String(req.body.username ?? '').trim();
  const password = String(req.body.password ?? '');
  if (!username || !password) {
    return res.status(400).json({ error: 'Please enter all fields before proceeding.' });
  }
  const user = User.findByUsername(username);
  const ok = user && (await bcrypt.compare(password, user.password_hash));
  // Same message for an unknown username and a wrong password
  if (!ok) return res.status(401).json({ error: 'Invalid username or password.' });
  res.json({ token: makeToken(user) });
});

// Step 1 of reset: no email service, so the code prints in the server terminal
router.post('/reset/request', (req, res) => {
  const user = User.findByEmail(req.body.email || '');
  if (user) {
    const code = String(crypto.randomInt(100000, 1000000));
    User.setResetCode(user.id, code, Date.now() + 10 * 60 * 1000); // 10 minutes
    console.log(`Reset code for ${user.email}: ${code}`);
  }
  res.json({ ok: true }); // same reply whether or not the email exists
});

// Step 2 of reset: check the code and save the new password
router.post('/reset/confirm', async (req, res) => {
  const { email, code, password } = req.body;
  if (!email || !code || !password || String(password).length < 8) {
    return res
      .status(400)
      .json({ error: 'Email, code, and a password of 8+ characters are required.' });
  }
  const user = User.findByEmail(email);
  const valid =
    user && user.reset_code === String(code) && user.reset_expires > Date.now();
  if (!valid) return res.status(400).json({ error: 'Invalid or expired code.' });

  User.setPassword(user.id, await bcrypt.hash(String(password), 12));
  res.json({ ok: true });
});

export default router;