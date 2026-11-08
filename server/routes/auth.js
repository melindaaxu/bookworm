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
    const user = await User.create({
      username: String(username),
      email: String(email),
      passwordHash,
    });
    res.status(201).json({ token: makeToken(user) });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Username or email already taken.' });
    }
    throw err;
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password required.' });
  }
  const user = await User.findOne({ email: String(email).toLowerCase() });
  const ok = user && (await bcrypt.compare(String(password), user.passwordHash));
  if (!ok) return res.status(401).json({ error: 'Invalid email or password.' });
  res.json({ token: makeToken(user) });
});

// Step 1 of reset: no email service, so the code prints in the server terminal
router.post('/reset/request', async (req, res) => {
  const user = await User.findOne({ email: String(req.body.email || '').toLowerCase() });
  if (user) {
    const code = String(crypto.randomInt(100000, 1000000));
    user.resetCode = code;
    user.resetExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();
    console.log(`Reset code for ${user.email}: ${code}`);
  }
  res.json({ ok: true }); // same reply whether or not the email exists
});

// Step 2 of reset: check the code and save the new password
router.post('/reset/confirm', async (req, res) => {
  const { email, code, password } = req.body;
  if (!email || !code || !password || String(password).length < 8) {
    return res.status(400).json({ error: 'Email, code, and a password of 8+ characters are required.' });
  }
  const user = await User.findOne({ email: String(email).toLowerCase() });
  const valid =
    user && user.resetCode === String(code) && user.resetExpires > new Date();
  if (!valid) return res.status(400).json({ error: 'Invalid or expired code.' });

  user.passwordHash = await bcrypt.hash(String(password), 12);
  user.resetCode = undefined;
  user.resetExpires = undefined;
  await user.save();
  res.json({ ok: true });
});

export default router;