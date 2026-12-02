import db from '../db.js';

const save = db.prepare(`
  INSERT INTO books (ol_key, title, author, year, cover_id)
  VALUES (@olKey, @title, @author, @year, @coverId)
  ON CONFLICT(ol_key) DO UPDATE SET title = excluded.title
  RETURNING id
`);

const byId = db.prepare(`
  SELECT id, ol_key AS olKey, title, author, year, cover_id AS coverId, description
  FROM books WHERE id = ?
`);

// --- rankings: each user has one ordered list, position 1 = favorite ---

/*
[GenAI Use]: Claude Opus 5.5 --> Role: Backend JS developer
Context: src/pages/Books.jsx is a page that displays information about a book in relation to the user.
Important information about the book include whether or not the book was ranked, wher ethe user ranked it if so, and other people's ratings, including friends.
The user is also able to add/delete the book from their list, and input a review for the book. The user can also see the latest rankings and reviews from other users, including friends.
Prompt: Add the book into the local database, including all relevant information about the book, and return the book's id. 
If the book already exists in the database, update its title and return its id.

LLM response start:
*/

const orderedIds = db.prepare(
  'SELECT book_id FROM rankings WHERE user_id = ? ORDER BY position'
);
const upsertPosition = db.prepare(`
  INSERT INTO rankings (user_id, book_id, position) VALUES (?, ?, ?)
  ON CONFLICT(user_id, book_id) DO UPDATE SET position = excluded.position
`);
const touch = db.prepare(`
  UPDATE rankings SET ranked_at = strftime('%Y-%m-%d %H:%M:%f', 'now')
  WHERE user_id = ? AND book_id = ?
`);
const setReview = db.prepare(
  'UPDATE rankings SET sentiment = ?, review = ? WHERE user_id = ? AND book_id = ?'
);
const deleteRanking = db.prepare(
  'DELETE FROM rankings WHERE user_id = ? AND book_id = ?'
);
const setPosition = db.prepare(
  'UPDATE rankings SET position = ? WHERE user_id = ? AND book_id = ?'
);

const myList = db.prepare(`
  SELECT b.id, b.title, b.author, b.year, b.cover_id AS coverId, r.position, r.sentiment,
         replace(r.ranked_at, ' ', 'T') || 'Z' AS rankedAt
  FROM rankings r JOIN books b ON b.id = r.book_id
  WHERE r.user_id = ?
  ORDER BY r.position
`);

const myRank = db.prepare(`
  SELECT position, sentiment, review,
         replace(ranked_at, ' ', 'T') || 'Z' AS rankedAt,
         (SELECT COUNT(*) FROM rankings WHERE user_id = ?) AS total
  FROM rankings WHERE user_id = ? AND book_id = ?
`);

const friendRankings = db.prepare(`
  SELECT u.username, r.position,
         (SELECT COUNT(*) FROM rankings x WHERE x.user_id = r.user_id) AS total
  FROM rankings r
  JOIN friendships f ON f.friend_id = r.user_id AND f.user_id = ?
  JOIN users u ON u.id = r.user_id
  WHERE r.book_id = ?
  ORDER BY u.username
`);

// Everyone's most recent rankings (and reviews) of one book
const latestRankings = db.prepare(`
  SELECT u.username, r.position, r.sentiment, r.review,
         (SELECT COUNT(*) FROM rankings x WHERE x.user_id = r.user_id) AS total,
         replace(r.ranked_at, ' ', 'T') || 'Z' AS rankedAt
  FROM rankings r JOIN users u ON u.id = r.user_id
  WHERE r.book_id = ?
  ORDER BY r.ranked_at DESC
  LIMIT 10
`);

// --- feed ---

// Trending = the books ranked by the most people in the past 7 days (top 10).
// Ties go to whichever was ranked most recently.
const trending = db.prepare(`
  SELECT b.id, b.title, b.author, b.year, b.cover_id AS coverId,
         COUNT(*) AS recentRankings,
         replace(MAX(r.ranked_at), ' ', 'T') || 'Z' AS lastRankedAt
  FROM rankings r JOIN books b ON b.id = r.book_id
  WHERE r.ranked_at >= strftime('%Y-%m-%d %H:%M:%f', 'now', '-7 days')
  GROUP BY b.id
  ORDER BY recentRankings DESC, MAX(r.ranked_at) DESC, b.id ASC
  LIMIT 10
`);

// The book you ranked most recently
const justRanked = db.prepare(`
  SELECT b.id, b.title, b.author, b.year, b.cover_id AS coverId, r.position,
         (SELECT COUNT(*) FROM rankings WHERE user_id = @me) AS total,
         replace(r.ranked_at, ' ', 'T') || 'Z' AS rankedAt
  FROM rankings r JOIN books b ON b.id = r.book_id
  WHERE r.user_id = @me
  ORDER BY r.ranked_at DESC
  LIMIT 1
`);

const ACTIVITY_LIMIT = 5; // how many rankings from friends are shown on the feed

// The newest rankings made by any of your friends
const friendPosts = db.prepare(`
  SELECT u.username, b.id, b.title, b.author, b.year, b.cover_id AS coverId, r.position,
         (SELECT COUNT(*) FROM rankings x WHERE x.user_id = r.user_id) AS total,
         replace(r.ranked_at, ' ', 'T') || 'Z' AS rankedAt
  FROM rankings r
  JOIN friendships f ON f.friend_id = r.user_id AND f.user_id = @me
  JOIN users u ON u.id = r.user_id
  JOIN books b ON b.id = r.book_id
  ORDER BY r.ranked_at DESC
  LIMIT ${ACTIVITY_LIMIT}
`);

// A book your friends ranked that you haven't: most friends first, then the
// one they ranked nearest the top of their lists
const friendsPick = db.prepare(`
  SELECT b.id, b.title, b.author, b.year, b.cover_id AS coverId,
         COUNT(*) AS friendCount,
         AVG(1.0 * r.position / t.total) AS avgRelativePosition,
         group_concat(u.username, ',') AS friends
  FROM rankings r
  JOIN friendships f ON f.friend_id = r.user_id AND f.user_id = @me
  JOIN (SELECT user_id, COUNT(*) AS total FROM rankings GROUP BY user_id) t
       ON t.user_id = r.user_id
  JOIN users u ON u.id = r.user_id
  JOIN books b ON b.id = r.book_id
  WHERE r.book_id NOT IN (SELECT book_id FROM rankings WHERE user_id = @me)
  GROUP BY b.id
  ORDER BY friendCount DESC, avgRelativePosition ASC, b.id ASC
  LIMIT 1
`);

// Fallback when friends give nothing: the most-ranked book you haven't ranked
const popularPick = db.prepare(`
  SELECT b.id, b.title, b.author, b.year, b.cover_id AS coverId,
         COUNT(r.user_id) AS rankedBy
  FROM books b LEFT JOIN rankings r ON r.book_id = b.id
  WHERE b.id NOT IN (SELECT book_id FROM rankings WHERE user_id = @me)
  GROUP BY b.id
  ORDER BY rankedBy DESC, b.id ASC
  LIMIT 1
`);

//[GenAI Use] LLM response end:
//Reflection: The LLM provided a comprehensive set of SQL queries and prepared statements for managing book rankings, including fetching user-specific rankings, trending books, and recommendations. 
//The code is well-structured and includes comments for my own clarity. It does not introduce any new potential security or general errors.

// Put a book at a position (1 = favorite). Everything else shifts to make room.
// Done in one transaction so the list is never left half-updated.
// review is optional: { sentiment, text } from the New post form
const place = db.transaction((userId, bookId, position, review) => {
  const ids = orderedIds
    .all(userId)
    .map((r) => r.book_id)
    .filter((id) => id !== bookId);
  const index = Math.min(Math.max(position, 1), ids.length + 1) - 1;
  ids.splice(index, 0, bookId);
  ids.forEach((id, i) => upsertPosition.run(userId, id, i + 1));
  touch.run(userId, bookId); // only the book you placed counts as "just ranked"
  if (review) setReview.run(review.sentiment, review.text, userId, bookId);
});

// Remove a book from your list and close the gap
const remove = db.transaction((userId, bookId) => {
  deleteRanking.run(userId, bookId);
  orderedIds.all(userId).forEach((r, i) => setPosition.run(i + 1, userId, r.book_id));
});

const clearAll = db.prepare('DELETE FROM books');

// Score out of 10 from your ranking: #1 is always 10.0, the rest are spread evenly below it.
// Example with 4 books: #1 = 10.0, #2 = 7.5, #3 = 5.0, #4 = 2.5
const scoreFor = (position, total) => Math.round((100 * (total - position + 1)) / total) / 10;

const Book = {
  save: (book) => save.get(book).id,
  findById: (id) => byId.get(id),
  myList: (userId) => {
    const rows = myList.all(userId);
    return rows.map((r) => ({ ...r, score: scoreFor(r.position, rows.length) }));
  },
  myRank: (userId, bookId) => {
    const rank = myRank.get(userId, userId, bookId);
    return rank ? { ...rank, score: scoreFor(rank.position, rank.total) } : null;
  },
  // Only people you follow, with their rating, highest rating first (ties: A to Z)
  friendRankings: (userId, bookId) =>
    friendRankings
      .all(userId, bookId)
      .map((r) => ({ ...r, score: scoreFor(r.position, r.total) }))
      .sort((a, b) => b.score - a.score || a.username.localeCompare(b.username)),  latestRankings: (bookId) => latestRankings.all(bookId),
  trending: () => trending.all(),
  justRanked: (userId) => justRanked.get({ me: userId }) ?? null,
  friendActivity: (userId) => friendPosts.all({ me: userId }),
  friendsPick: (userId) => friendsPick.get({ me: userId }) ?? null,
  popularPick: (userId) => popularPick.get({ me: userId }) ?? null,
  place: (userId, bookId, position, review) => place(userId, bookId, position, review),
  remove: (userId, bookId) => remove(userId, bookId),
  deleteAll: () => clearAll.run(),
};

export default Book;