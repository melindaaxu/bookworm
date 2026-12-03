import { Router } from 'express';
import bcrypt from 'bcrypt';
import crypto from 'node:crypto';
import User from '../models/User.js';
import { makeToken } from '../middleware/auth.js';

const router = Router();

/*
[GenAI Use]: Claude Opus 5.5 --> Role: Backend JS developer
Context: server/routes/auth.js handles account creation and login. The A1 user story says a new user must fill in every field,
use a password of at least 8 characters, and get a clear message if the username or email is already taken.
Prompt: Rewrite the /signup route so it validates the request body to match the A1 user story. Show a separate error for an empty field,
a short password, a taken username (case-insensitive) and a taken email, and keep handling the database's unique-constraint error.

LLM response start:
*/

const USERNAME_TAKEN = 'The username entered is already in use.';
const EMAIL_TAKEN = 'An account with that email already exists.';

router.post('/signup', async (req, res) => {
  const username = String(req.body.username ?? '').trim();
  const email = String(req.body.email ?? '').trim();
  const password = String(req.body.password ?? '');
  if (!username || !email || !password) {
    return res.status(400).json({ error: 'Please enter all fields before proceeding.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }
  // Case-insensitive, so "Erika" counts as taken when "erika" exists
  if (User.findByUsername(username)) {
    return res.status(409).json({ error: USERNAME_TAKEN });
  }
  if (User.findByEmail(email)) {
    return res.status(409).json({ error: EMAIL_TAKEN });
  }
  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = User.create({ username, email, passwordHash });
    res.status(201).json({ token: makeToken(user) });
  } catch (err) {
    // Backstop if someone else claimed the name while the password was hashing
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      const error = err.message.includes('users.email') ? EMAIL_TAKEN : USERNAME_TAKEN;
      return res.status(409).json({ error });
    }
    throw err;
  }
});

//[GenAI Use] LLM response end:
//Reflection: The LLM split the old single error message into one message per case, which matches the wording in our user story.
//I checked that the case-insensitive username check works because of COLLATE NOCASE on the users table, and kept the unique-constraint catch as a backstop.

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