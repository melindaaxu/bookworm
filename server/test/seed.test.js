import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import Database from 'better-sqlite3';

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
  { user: 'jo', friend: 'alex' },
  { user: 'sam', friend: 'erika' }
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
// [GenAI Use] The LLM appears to write relationship checks for those friendships which should not exist. first I will run the tests and identify that they work. Upon verifying that they work, I will temporarily added test for relationships that should be present in the db, to see that they fail. The tests do fail correctly and I changed the variable names and spacing to match the rest of the file.