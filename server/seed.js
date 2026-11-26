import 'dotenv/config';
import bcrypt from 'bcrypt';
import db from './db.js';
import User from './models/User.js';
import Book from './models/Book.js';

User.deleteAll(); // also clears friendships and rankings
Book.deleteAll();
// Restart the id counters so the books are always /books/1, /books/2, ...
db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users', 'books')");

const password = await bcrypt.hash('password123', 12);
const erika = User.create({ username: 'erika', email: 'erika@test.com', passwordHash: password });
const sam = User.create({ username: 'sam', email: 'sam@test.com', passwordHash: password });
const alex = User.create({ username: 'alex', email: 'alex@test.com', passwordHash: password });

// erika is friends with sam and alex
const befriend = db.prepare('INSERT INTO friendships (user_id, friend_id) VALUES (?, ?)');
befriend.run(erika.id, sam.id);
befriend.run(erika.id, alex.id);

// A starter library you write yourself, no internet needed
const [hobbit, dune, pride, circe, station] = [
  { title: 'The Hobbit', author: 'J. R. R. Tolkien', year: 1937 },
  { title: 'Dune', author: 'Frank Herbert', year: 1965 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', year: 1813 },
  { title: 'Circe', author: 'Madeline Miller', year: 2018 },
  { title: 'Station Eleven', author: 'Emily St. John Mandel', year: 2014 },
].map((b) => Book.save({ ...b, olKey: null, coverId: null }));

// When each ranking was made, so the feed has something "recent" to show
const when = db.prepare(`
  UPDATE rankings SET ranked_at = strftime('%Y-%m-%d %H:%M:%f', 'now', ?)
  WHERE user_id = ? AND book_id = ?
`);
const rank = (user, book, position, ago) => {
  Book.place(user.id, book, position);
  when.run(ago, user.id, book);
};

rank(sam, hobbit, 1, '-5 days'); //  sam:  1 The Hobbit, 2 Dune, 3 Circe
rank(sam, dune, 2, '-4 days');
rank(sam, circe, 3, '-2 hours');
rank(alex, dune, 1, '-3 days'); //   alex: 1 Dune, 2 The Hobbit, 3 Station Eleven
rank(alex, hobbit, 2, '-2 days');
rank(alex, station, 3, '-30 minutes'); // the newest friend post
rank(erika, pride, 1, '-10 minutes'); // what erika just ranked

console.log('Seeded: users erika/sam/alex, 5 books, ranked lists with times');