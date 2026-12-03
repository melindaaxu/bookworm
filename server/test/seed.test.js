import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import Database from 'better-sqlite3';


//These tests are to be run immediately after seeding to ensure test accuracy

//seed from root:
//npm run seed --prefix server

//seed from /server:
//npm run seed

//run tests from root:
//npm test --prefix server

//run test from /server:
//npm test

//these tests evaluate whether the seeded data is saved in the local db correctly.



// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: Node.js developer writing tests. Context: server/seed.js seeds server/bookworm.db with 4 users and corresponding usernames and emails. Task: in server/test/seed.test.js, check that the db file exists, it has a user table, and that each seeted user exists in the db. Criteria: you should only read the db and tests should not change it. Write the tests with assertion and keep it minimal"
// [GenAI Use] LLM Response Start

// npm test runs from server/, so this is server/bookworm.db
const dbFile = 'bookworm.db';
let db;

// Open read-only so the tests can't change the database
before(() => {
  if (fs.existsSync(dbFile)) db = new Database(dbFile, { readonly: true });
});

after(() => {
  db?.close();
});

// The 4 accounts seed.js creates
const seededUsers = [
  { username: 'erika', email: 'erika@test.com' },
  { username: 'sam', email: 'sam@test.com' },
  { username: 'alex', email: 'alex@test.com' },
  { username: 'jo', email: 'jo@test.com' },
];

test('database file exists', () => {
  assert.ok(fs.existsSync(dbFile), 'No bookworm.db. Run: npm run seed --prefix server');
});

test('database has a users table', () => {
  const table = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'users'").get();
  assert.ok(table, 'No users table in bookworm.db');
});

for (const { username, email } of seededUsers) {
  test(`seeded user ${username} exists`, () => {
    const user = db.prepare('SELECT username, email FROM users WHERE username = ?').get(username);
    assert.ok(user, `${username} is missing from the users table`);
    assert.equal(user.email, email);
  });
}
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: The code appears to check that a db exists and the db correctly has a user table, then appropriately checks that each username and email correspond. I made some changes regarding the flexibility of file used, because we expect this test to be run internally, and the database would be seeded before running the test. The test also appropriately allows for other users beyond those seeded to exist.

// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: Node.js developer writing tests. Context: server/seed.js seeds server/bookworm.db with 4 users. Their friendships are seeded in a friendships table, with their internal user id store in users is used to map friendships with other user ids. each friend_id corresponding to user_id, indicates a one directional frienship only Task: in server/test/seed.test.js, check that the db file exists, it has a friendships table, and that each seeded frienship relationship exists in the db. Criteria: you should only read the db and tests should not change it. Write the tests with assertion and keep it minimal"
// [GenAI Use] LLM Response Start

// The friendships seed.js creates, one row each: user follows friend (one direction only)
const seededFriendships = [
  { user: 'erika', friend: 'sam' },
  { user: 'erika', friend: 'alex' },
//human
  { user: 'sam', friend: 'erika' },
];

test('database has a friendships table', () => {
  const table = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'friendships'").get();
  assert.ok(table, 'No friendships table in bookworm.db');
});

for (const { user, friend } of seededFriendships) {
  test(`seeded friendship ${user} -> ${friend} exists`, () => {
    // Look up both users' ids by username, then find the row linking them
    const row = db
      .prepare(
        `SELECT 1 FROM friendships f
         JOIN users u ON u.id = f.user_id
         JOIN users v ON v.id = f.friend_id
         WHERE u.username = ? AND v.username = ?`
      )
      .get(user, friend);
    assert.ok(row, `${user} -> ${friend} is missing from the friendships table`);
  });
}
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: Code verifies that a friendships table exists and that some of the relationships seeded exist but not all. I verified that these tests will fail but changing the names to be wrong temporarily. I will then add additional test for the other seeded relationships as well as negative assertions

// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: Node.js developer writing tests. Context: server/seed.js seeds server/bookworm.db with 4 users. Their friendships are seeded in a friendships table, with their internal user id store in users is used to map friendships with other user ids. each friend_id corresponding to user_id, indicates a one directional frienship only Task: add negative assertions indicating that the roles are one directional. alex is not friends with erika and alex is not friends with jo. Criteria: you should only read the db and tests should not change it. Write the tests with assertion and keep it minimal"
// [GenAI Use] LLM Response Start

// Pairs that must NOT exist: erika -> alex and jo -> alex exist, but not the reverse
const notSeededFriendships = [
  { user: 'alex', friend: 'erika' },
  { user: 'alex', friend: 'jo' },

  { user: 'jo', friend: 'alex'},
];

for (const { user, friend } of notSeededFriendships) {
  test(`friendship is one directional: ${user} -> ${friend} does not exist`, () => {
    const row = db
      .prepare(
        `SELECT 1 FROM friendships f
         JOIN users u ON u.id = f.user_id
         JOIN users v ON v.id = f.friend_id
         WHERE u.username = ? AND v.username = ?`
      )
      .get(user, friend);
    assert.equal(row, undefined, `${user} -> ${friend} should not be in the friendships table`);
  });
}
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: The LLM appears to write relationship checks for those friendships which should not exist. first I will run the tests and identify that they work. Upon verifying that they work, I will temporarily added test for relationships that should be present in the db, to see that they fail. The tests do fail correctly and I changed the variable names and spacing to match the rest of the file.

// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: Node.js developer writing tests. Context: server/seed.js seeds server/bookworm.db with 4 users. Their friendships are seeded in a friendships table, with their internal user id store in users is used to map friendships with other user ids. each friend_id corresponding to user_id, indicates a one directional frienship only Task: create assertions for the starter library created. using the library api, verify that each book title has a corresponding author year, olKey and coverId. Criteria: you should only read the db and tests should not change it. Write the tests with assertion and keep it minimal"
// [GenAI Use] LLM Response Start

// The starter library seed.js creates. olKey and coverId come from the Open Library
// search API (https://openlibrary.org/search.json), the same one the app's book search uses,
// so a searched book matches its seeded copy instead of being saved twice.
const seededBooks = [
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
];

for (const expected of seededBooks) {
  test(`seeded book ${expected.title} has the right author, year, olKey and coverId`, () => {
    const book = db
      .prepare('SELECT title, author, year, ol_key AS olKey, cover_id AS coverId FROM books WHERE title = ?')
      .get(expected.title);
    assert.ok(book, `${expected.title} is missing from the books table`);
    assert.deepEqual(book, expected);
  });
}
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: Tests appear to be complete and comprehensive. Upon running the tests it appears the seeding does not fill every field in the DB, I will change the seeding to include this. Then I will search the api library and verify the keys and coverids in the test match with the correct books in the library

// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: Node.js developer writing tests. Context: app stores information based off rankings of books. They are ranked starting from 1, being the highest score. The book ranked 1 is given a 10.0 score, other scores are calculated using the following formula 10 x (total books - book position + 1)/ total books. Task: Verify that the scores for each seeded invidual are calculated appropriately, the total number of book rankings they have made (with that userId) is equal to the amount seeded, and that all the positions of the books are saved accordingly) Criteria: you should only read the db and tests should not change it. Write the tests with assertion and keep it minimal"
// [GenAI Use] LLM Response Start

// Each user's seeded list, favorite first, with the score each position should get:
// 10 x (total - position + 1) / total, rounded to one decimal
const seededRankings = {
  erika: { titles: ['Pride and Prejudice', 'The Hobbit'], scores: [10, 5] },
  sam: { titles: ['The Hobbit', 'Dune', 'Circe'], scores: [10, 6.7, 3.3] },
  alex: { titles: ['Dune', 'The Hobbit', 'Station Eleven'], scores: [10, 6.7, 3.3] },
  jo: {
    titles: [
      'Dune',
      'The Hobbit',
      'Pride and Prejudice',
      'Project Hail Mary',
      'The Midnight Library',
      'Klara and the Sun',
      'Piranesi',
      'Educated',
    ],
    scores: [10, 8.8, 7.5, 6.3, 5, 3.8, 2.5, 1.3],
  },
};

// One user's rankings, favorite first, with their total number of rankings (looked up by user id)
const rankingsOf = (username) =>
  db
    .prepare(
      `SELECT b.title, r.position,
              (SELECT COUNT(*) FROM rankings x WHERE x.user_id = r.user_id) AS total
       FROM rankings r
       JOIN users u ON u.id = r.user_id
       JOIN books b ON b.id = r.book_id
       WHERE u.username = ? ORDER BY r.position`
    )
    .all(username);

// How many rankings a user has, counted by their user id
const rankingCount = (username) => {
  const user = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  return db.prepare('SELECT COUNT(*) AS n FROM rankings WHERE user_id = ?').get(user.id).n;
};

for (const [username, { titles, scores }] of Object.entries(seededRankings)) {
  // Checked first. If the count is off, this user has ranked more books since seeding,
  // so their positions and scores can't match the seed and those two tests are skipped.
  test(`${username} has ${titles.length} seeded rankings`, () => {
    assert.equal(rankingCount(username), titles.length);
  });

  const countMatches = () => rankingCount(username) === titles.length;
  const skipReason = `${username}'s number of rankings doesn't match the seed`;

  test(`${username}'s books are saved at the seeded positions`, (t) => {
    if (!countMatches()) return t.skip(skipReason);
    const rows = rankingsOf(username);
    assert.deepEqual(rows.map((r) => r.title), titles);
    assert.deepEqual(rows.map((r) => r.position), titles.map((_, i) => i + 1));
  });

  test(`${username}'s scores follow 10 x (total - position + 1) / total`, (t) => {
    if (!countMatches()) return t.skip(skipReason);
    const actual = rankingsOf(username).map(
      ({ position, total }) => Math.round((100 * (total - position + 1)) / total) / 10
    );
    assert.deepEqual(actual, scores);
  });
}
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: My original prompt checked strict values for calculated ratings. However, these ratings are only determined off seeding values. I will change the tests to check that the number of ratings are the same, and then check that the values are the same. This rating value tests may fail if someone reranks a book, but since this is an internal test case meant for use immediately after seeding, I think this is an appropriate test given use case specification. The test themselves seem to be comprehensive.