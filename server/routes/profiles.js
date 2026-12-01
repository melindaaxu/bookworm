import { Router } from 'express';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// The logged-in user's own profile
router.get('/me', requireAuth, (req, res) => {
  const user = User.findById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json(user);
});

// Anyone logged in can view another profile, public fields only
router.get('/profiles/:username', requireAuth, (req, res) => {
  const user = User.findPublicByUsername(req.params.username);
  if (!user) return res.status(404).json({ error: 'Profile not found.' });
  res.json(user);
});

// Mark quick start guide as done for a user that is logged in
router.put('/me/guide', requireAuth, (req, res) => {
  User.completeGuide(req.userId);
  res.json({ ok: true })
})

export default router;