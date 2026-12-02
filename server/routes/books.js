import { Router } from 'express';
import Book from '../models/Book.js';
import { requireAuth } from '../middleware/auth.js';
import User from '../models/User.js';

const router = Router();
router.use(requireAuth);

// "sam", "sam and alex", "sam, alex and jo"
const joinNames = (names) =>
  names.length <= 1
    ? names.join('')
    : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

// Everything the home page shows, in one request
router.get('/feed', (req, res) => {
  const justRanked = Book.justRanked(req.userId);
  const friendActivity = Book.friendActivity(req.userId);
  const followingCount = User.following(req.userId).length;

  let recommended = null;
  const fromFriends = Book.friendsPick(req.userId);
  if (fromFriends) {
    const { friends, friendCount, avgRelativePosition, ...book } = fromFriends;
    const names = friends.split(',').sort();
    recommended = { ...book, reason: `Ranked by ${joinNames(names)}` };
  } else {
    const popular = Book.popularPick(req.userId);
    if (popular) {
      const { rankedBy, ...book } = popular;
      recommended = { ...book, reason: 'Popular on Bookworm' };
    }
  }

    res.json({ justRanked, friendActivity, followingCount, recommended, trending: Book.trending() });
});

/*
[GenAI Use]: Claude Opus 5.5 --> Role: Backend JS developer
Context: src/pages/Books.jsx is a page that displays information about a book in relation to the user.
Important information about the book include whether or not the book was ranked, where the user ranked it if so, and other people's ratings, including friends.
All prompts need to be able to be properly routed to and display the correct information on the frontend.
Prompt: Create all routes necessary to display a book's information, including the user's ranking, friends' rankings, and latest rankings from all users.
Set up checkpoints that fail the prompt if the book does not exist, or if the user is not logged in. Use the existing database and models to fetch this information.

LLM response start:
*/

// Search Open Library (free, no API key). Must come before '/books/:id'.
router.get('/books/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json([]);

  const url = new URL('https://openlibrary.org/search.json');
  url.searchParams.set('q', q);
  url.searchParams.set('limit', '10');
  url.searchParams.set('fields', 'key,title,author_name,first_publish_year,cover_i');

  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw new Error(`Open Library returned ${response.status}`);
    const data = await response.json();
    res.json(
      data.docs.map((d) => ({
        olKey: d.key.replace('/works/', ''),
        title: d.title,
        author: (d.author_name || []).join(', '),
        year: d.first_publish_year ?? null,
        coverId: d.cover_i ?? null,
      }))
    );
  } catch (err) {
    console.error('Book search failed:', err.message);
    res.status(502).json({ error: 'Book search is unavailable right now.' });
  }
});

// Save a book (picked from search results) into your local database
router.post('/books', (req, res) => {
  const { olKey, title, author, year, coverId } = req.body;
  if (!title) return res.status(400).json({ error: 'A title is required.' });

  const id = Book.save({
    olKey: olKey ? String(olKey) : null,
    title: String(title),
    author: String(author || ''),
    year: Number.isInteger(year) ? year : null,
    coverId: Number.isInteger(coverId) ? coverId : null,
  });
  res.status(201).json({ id });
});

// Your own ranked list, favorite first
router.get('/rankings/me', (req, res) => {
  res.json(Book.myList(req.userId));
});

// One book: its info, your position, and your friends' positions
router.get('/books/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid book id.' });

  const book = Book.findById(id);
  if (!book) return res.status(404).json({ error: 'Book not found.' });

  res.json({
    ...book,
    myRank: Book.myRank(req.userId, id), // { position, total, review } or null
    friendRankings: Book.friendRankings(req.userId, id),
    latestRankings: Book.latestRankings(id), // everyone's newest rankings and reviews
  });
});

//[GenAI Use] LLM response end:
//[GenAI Use] Reflection: The LLM provided a comprehensive set of API routes for managing book information, including searching for books, 
// saving them to the local database, retrieving user-specific rankings, and fetching friends' rankings. 
// The code is well-structured and includes error handling for invalid inputs and missing data. 
//-----

// Put a book at a position in your list (1 = favorite). A position past the
// end just puts it last, and the books below shift down to make room.
// Coming from New post, it also saves how you felt (sentiment) and your review text.
// Without a sentiment, only the position changes and any old review is kept.
router.put('/books/:id/ranking', (req, res) => {
  const id = Number(req.params.id);
  const position = Number(req.body.position);
  const { sentiment, review } = req.body;
  if (!Number.isInteger(id) || !Number.isInteger(position) || position < 1) {
    return res.status(400).json({ error: 'Position must be a whole number, 1 or higher.' });
  }
  if (sentiment !== undefined && !['loved', 'fine', 'disliked'].includes(sentiment)) {
    return res.status(400).json({ error: 'Sentiment must be loved, fine, or disliked.' });
  }
  if (review !== undefined && (typeof review !== 'string' || review.trim().length > 500)) {
    return res.status(400).json({ error: 'A review must be text of 500 characters or fewer.' });
  }
  if (!Book.findById(id)) return res.status(404).json({ error: 'Book not found.' });

  const reviewData = sentiment ? { sentiment, text: (review ?? '').trim() } : undefined;
  Book.place(req.userId, id, position, reviewData);
  res.json({ ok: true });
});

// Take a book off your list
router.delete('/books/:id/ranking', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid book id.' });

  Book.remove(req.userId, id);
  res.json({ ok: true });
});

export default router;