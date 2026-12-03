import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: Node.js developer writing tests. Context: my app allows users to search and rank books, and a guide is autmoatically shown to them if they have not completely the guide previously. Whether a user has completed the guide is stored in the guide_done column of the users table where 0 is non completed and 1 is completed. Task: in server/test/guide.test.js file, write tests that check a new user has guide_done set to 0, that User.findById finds and returns this value, and that User.completeGuide sets it to 1. Criteria: use a temporary database so the local bookworm.db is never changed. Write the tests with assertions and keep it minimal."
// [GenAI Use] LLM Response Start
import os from 'node:os';

// Point db.js at a throwaway file BEFORE loading it, so bookworm.db is never touched.
// (db.js reads DB_FILE when it's first imported, so these imports have to come after.)
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bookworm-guide-test-'));
process.env.DB_FILE = path.join(tmpDir, 'test.db');
const { default: db } = await import('../db.js');
const { default: User } = await import('../models/User.js');

after(() => {
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const { id } = User.create({ username: 'newbie', email: 'newbie@test.com', passwordHash: 'not-a-real-hash' });
const guideDoneColumn = () => db.prepare('SELECT guide_done FROM users WHERE id = ?').get(id).guide_done;

test('a new user has guide_done set to 0', () => {
  assert.equal(guideDoneColumn(), 0);
});

test('User.findById returns guide_done as guideDone', () => {
  assert.equal(User.findById(id).guideDone, 0);
});

test('User.completeGuide sets guide_done to 1', () => {
  User.completeGuide(id);
  assert.equal(guideDoneColumn(), 1);
  assert.equal(User.findById(id).guideDone, 1);
});
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: Code for tests appear to be adequate in checking that the newly created user initially has guide_done set to 0. The second test made me realize I will have to change findById to return a guideDone property as well, since we retrieve users from db by ID. Tests for value after setting guide appear to be correct.

test('guide_done is still 1 if completeGuide called twice', () => {
  User.completeGuide(id);
  assert.equal(guideDoneColumn(), 1);
  assert.equal(User.findById(id).guideDone, 1);
  User.completeGuide(id);
  assert.equal(guideDoneColumn(), 1);
  assert.equal(User.findById(id).guideDone, 1);
});

const { id: id2 } = User.create({ username: 'newbie2', email: 'newbie2@test.com', passwordHash: 'not-a-real-hash2' });
const guideDoneColumn2 = () => db.prepare('SELECT guide_done FROM users WHERE id = ?').get(id2).guide_done;


//test of complete guide status from account creation
test('complete guide completion work flow from account creation', () => {
  assert.equal(guideDoneColumn2(), 0);
  assert.equal(User.findById(id2).guideDone, 0);
  User.completeGuide(id2);
  assert.equal(guideDoneColumn2(), 1);
  assert.equal(User.findById(id2).guideDone, 1);
});