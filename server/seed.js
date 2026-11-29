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
const jo = User.create({ username: 'jo', email: 'jo@test.com', passwordHash: password }); // nobody's friend

// erika is friends with sam and alex
const befriend = db.prepare('INSERT INTO friendships (user_id, friend_id) VALUES (?, ?)');
befriend.run(erika.id, sam.id);
befriend.run(erika.id, alex.id);
befriend.run(jo.id, alex.id);
befriend.run(sam.id, erika.id);

// A starter library you write yourself, no internet needed
const [hobbit, dune, pride, circe, station, hailMary, library, klara, piranesi, educated] = [
  { title: 'The Hobbit', author: 'J. R. R. Tolkien', year: 1937 },
  { title: 'Dune', author: 'Frank Herbert', year: 1965 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', year: 1813 },
  { title: 'Circe', author: 'Madeline Miller', year: 2018 },
  { title: 'Station Eleven', author: 'Emily St. John Mandel', year: 2014 },
  { title: 'Project Hail Mary', author: 'Andy Weir', year: 2021 },
  { title: 'The Midnight Library', author: 'Matt Haig', year: 2020 },
  { title: 'Klara and the Sun', author: 'Kazuo Ishiguro', year: 2021 },
  { title: 'Piranesi', author: 'Susanna Clarke', year: 2020 },
  { title: 'Educated', author: 'Tara Westover', year: 2018 },
].map((b) => Book.save({ ...b, olKey: null, coverId: null }));

// When each ranking was made (and an optional review), so the feed has something recent to show
const when = db.prepare(`
  UPDATE rankings SET ranked_at = strftime('%Y-%m-%d %H:%M:%f', 'now', ?)
  WHERE user_id = ? AND book_id = ?
`);
const rank = (user, book, position, ago, review) => {
  Book.place(user.id, book, position, review ? { sentiment: 'loved', text: review } : undefined);
  when.run(ago, user.id, book);
};

rank(sam, hobbit, 1, '-5 days', 'Read it every year. Still perfect.'); // sam: 1 Hobbit, 2 Dune, 3 Circe
rank(sam, dune, 2, '-4 days');
rank(sam, circe, 3, '-2 hours', 'Beautiful retelling.');
rank(alex, dune, 1, '-3 days', 'Slow start, unforgettable world.'); //  alex: 1 Dune, 2 Hobbit, 3 Station Eleven
rank(alex, hobbit, 2, '-2 days');
rank(alex, station, 3, '-30 minutes'); // the newest friend post
rank(erika, pride, 1, '-10 minutes'); // what erika just ranked

// jo isn't anyone's friend, but still counts toward "trending"
rank(jo, dune, 1, '-1 day');
rank(jo, hobbit, 2, '-20 hours', 'A comfort read.');
rank(jo, pride, 3, '-18 hours');
rank(jo, hailMary, 4, '-12 hours', 'Could not put it down.');
rank(jo, library, 5, '-9 hours');
rank(jo, klara, 6, '-6 hours');
rank(jo, piranesi, 7, '-3 hours');
rank(jo, educated, 8, '-6 days');

console.log('Seeded: 4 users, 10 books, ranked lists with times and a few reviews');