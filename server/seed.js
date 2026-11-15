import 'dotenv/config';
import bcrypt from 'bcrypt';
import db from './db.js';
import User from './models/User.js';
import Book from './models/Book.js';

User.deleteAll();
User.create({
  username: 'erika',
  email: 'erika@test.com',
  passwordHash: await bcrypt.hash('password123', 12),
});
User.create({
  username: 'sam',
  email: 'sam@test.com',
  passwordHash: await bcrypt.hash('password123', 12),
});
User.create({
  username: 'test',
  email: 'test@test.com',
  passwordHash: await bcrypt.hash('test', 12),
});
console.log('Seeded');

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
const books = [
  { title: 'The Hobbit', author: 'J. R. R. Tolkien', year: 1937 },
  { title: 'Dune', author: 'Frank Herbert', year: 1965 },
  { title: 'Pride and Prejudice', author: 'Jane Austen', year: 1813 },
].map((b) => ({ ...b, id: Book.save({ ...b, olKey: null, coverId: null }) }));

// Each person's ordered list, favorite first
Book.place(sam.id, books[0].id, 1); // sam:  1 The Hobbit, 2 Dune
Book.place(sam.id, books[1].id, 2);
Book.place(alex.id, books[1].id, 1); // alex: 1 Dune, 2 The Hobbit, 3 Pride and Prejudice
Book.place(alex.id, books[0].id, 2);
Book.place(alex.id, books[2].id, 3);

console.log('Seeded: users erika/sam/alex, 3 books, some ranked lists');
