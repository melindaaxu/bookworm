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