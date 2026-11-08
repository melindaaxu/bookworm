import { Router } from 'express';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// The logged-in user's own profile
router.get('/me', requireAuth, async (req, res) => {
  const user = await User.findById(req.userId).select('username email bio createdAt');
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json(user);
});

// Anyone logged in can view another profile, public fields only
router.get('/profiles/:username', requireAuth, async (req, res) => {
  const user = await User.findOne({ username: String(req.params.username) })
    .select('username bio createdAt');
  if (!user) return res.status(404).json({ error: 'Profile not found.' });
  res.json(user);
});

export default router;