import { Router } from 'express';
import User from '../models/User.js';
import Book from '../models/Book.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// The logged-in user's own profile
router.get('/me', requireAuth, (req, res) => {
  const user = User.findById(req.userId);
  if (!user) return res.status(404).json({ error: 'User not found.' });
  res.json(user);
});
/* [GenAI Use] Model: Claude Opus 5.5 (same search/follow prompt as in server/models/User.js)
LLM Response Start (profile follow status + search/follow routes) */
// Anyone logged in can view another profile, public fields only
router.get('/profiles/:username', requireAuth, (req, res) => {
  const user = User.findPublicByUsername(req.params.username);
  if (!user) return res.status(404).json({ error: 'Profile not found.' });
  const id = User.idByUsername(req.params.username);
  res.json({
    ...user,
    isMe: id === req.userId,
    following: User.isFollowing(req.userId, id),
    rankings: Book.myList(id), // added for issue #21, c3 by human
  });
});

// Search readers by part of their username
router.get('/profiles', requireAuth, (req, res) => {
  const q = String(req.query.q ?? '').trim();
  res.json(q ? User.search(q) : []);
});

// Who the logged-in user follows
router.get('/me/following', requireAuth, (req, res) => {
  res.json(User.following(req.userId));
});

// Follow a reader 
router.post('/profiles/:username/follow', requireAuth, (req, res) => {
  const targetId = User.idByUsername(req.params.username);
  if (!targetId) return res.status(404).json({ error: 'Profile not found.'});
  if (targetId === req.userId) {
    return res.status(400).json({ error: "You can't follow yourself." });
  }
  if (User.isFollowing(req.userId, targetId)) {
    return res.status(409).json({ error: 'You already follow this reader.' });
  }
  User.follow(req.userId, targetId);
  res.status(201).json({ following: true });
});
// [GenAI Use] LLM Response End (profile follow status + search/follow routes)
/* [GenAI Use] Reflection: The LLM handled search as the user story specified. 
 I wrote unfollow and had to refactor some suggestions the LLM made for clean code.
 I also tested following, unfollowing, can't follow yourself functionalities */

// Unfollow a reader
router.delete('/profiles/:username/follow', requireAuth, (req, res) => {
  const targetId = User.idByUsername(req.params.username);
  if (!targetId) return res.status(404).json({ error: 'Profile not found.'});
  if (!User.isFollowing(req.userId, targetId)) {
    return res.status(404).json({ error: "You don't follow this reader."});
  }
  User.unfollow(req.userId, targetId);
  res.json({ following: false });
});

// Mark quick start guide as done for a user that is logged in
router.put('/me/guide', requireAuth, (req, res) => {
  User.completeGuide(req.userId);
  res.json({ ok: true })
})

export default router;