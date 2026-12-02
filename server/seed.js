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
const frank = User.create({ username: 'frank', email: 'frank@test.com', passwordHash: password });


// erika is friends with sam and alex
const befriend = db.prepare('INSERT INTO friendships (user_id, friend_id) VALUES (?, ?)');
befriend.run(erika.id, sam.id);
befriend.run(erika.id, alex.id);
befriend.run(sam.id, erika.id);
befriend.run(alex.id, frank.id);

User.completeGuide(erika.id);
User.completeGuide(sam.id);
User.completeGuide(alex.id);
User.completeGuide(jo.id);

// genai added olkey and coverId identification, other fields added by human
// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: Open Library librarian with known adresses and keys for all books stored in the library. Context: App stores information about books and a script is seeding a database with information about the books. DB should include open library key or olkey and coverId Task: for each book seeded in the db already, add the corresonding olKey and coverId to each database entry. Criteria: only alter the array of objects being mapped into Book.save. Book.save then should not pass olkey and coverId as null since you have added their corresponding identification"
// [GenAI Use] LLM Response Start

// A starter library you write yourself, no internet needed. olKey and coverId are the
// real Open Library ids, so searching for one of these books finds this copy instead of adding a second.
const [hobbit, dune, pride, circe, station, hailMary, library, klara, piranesi, educated] = [
  { title: 'The Hobbit', author: 'J. R. R. Tolkien', year: 1937, olKey: 'OL27482W', coverId: 14627509 },
  { title: 'Dune', author: 'Frank Herbert', year: 1965, olKey: 'OL893414W', coverId: 11481354 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', year: 1813, olKey: 'OL66554W', coverId: 14348537 },
  { title: 'Circe', author: 'Madeline Miller', year: 2018, olKey: 'OL18012166W', coverId: 8739376 },
  { title: 'Station Eleven', author: 'Emily St. John Mandel', year: 2014, olKey: 'OL17202418W', coverId: 7369961 },
  { title: 'Project Hail Mary', author: 'Andy Weir', year: 2021, olKey: 'OL21745884W', coverId: 11200092 },
  { title: 'The Midnight Library', author: 'Matt Haig', year: 2020, olKey: 'OL20965973W', coverId: 10313767 },
  { title: 'Klara and the Sun', author: 'Kazuo Ishiguro', year: 2021, olKey: 'OL20883297W', coverId: 10648686 },
  { title: 'Piranesi', author: 'Susanna Clarke', year: 2020, olKey: 'OL20893680W', coverId: 10226290 },
  { title: 'Educated', author: 'Tara Westover', year: 2018, olKey: 'OL18139176W', coverId: 8314077 },
].map((b) => Book.save(b));
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: GenAI added olKey and coverId for each book. It appears to have added the correct values and I will also verify them myself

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
rank(erika, hobbit, 2, '-4 hours', 'Wonderfully stunning'); // 

// jo isn't anyone's friend, but still counts toward "trending"
rank(jo, dune, 1, '-1 day');
rank(jo, hobbit, 2, '-20 hours', 'A comfort read.');
rank(jo, pride, 3, '-18 hours');
rank(jo, hailMary, 4, '-12 hours', 'Could not put it down.');
rank(jo, library, 5, '-9 hours');
rank(jo, klara, 6, '-6 hours');
rank(jo, piranesi, 7, '-3 hours');
rank(jo, educated, 8, '-6 days');

console.log('Seeded: 5 users, 10 books, ranked lists with times and a few reviews');