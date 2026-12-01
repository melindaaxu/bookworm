import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import express from 'express';

// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: Node.js developer writing tests. Context: my app allows users to search and rank books, and a guide is automatically shown to them if they have not completed the guide previously. Whether a user has completed the guide is stored in the guide_done column of the users table where 0 is not completed and 1 is completed. Users must be logged in to view or update their profile, which is handled by the routes in server/routes/profiles.js. Task: in server/test/guideRoute.test.js file, write tests that check a new PUT /api/me/guide route returns 401 when the user is not logged in, and sets guide_done to 1 for the logged in user using completeGuide(id), does not change guide_done for any other user, and that GET /api/me returns the updated value. Criteria: use a temporary database so the local bookworm.db is never changed. Write the tests with assertions and keep it minimal."
// [GenAI Use] LLM Response Start

// Point db.js at a throwaway file BEFORE loading it, so bookworm.db is never touched.
// A test-only secret signs the login tokens, so the tests don't depend on server/.env.
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bookworm-guide-route-test-'));
process.env.DB_FILE = path.join(tmpDir, 'test.db');
process.env.JWT_SECRET = 'test-only-secret';
const { default: db } = await import('../db.js');
const { default: User } = await import('../models/User.js');
const { makeToken } = await import('../middleware/auth.js');
const { default: profileRoutes } = await import('../routes/profiles.js');

// Only the profiles routes, mounted like server/index.js does, on any free port
const app = express();
app.use(express.json());
app.use('/api', profileRoutes);
let server;
let baseUrl;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}/api`;
});

after(() => {
  server.close();
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const user = User.create({ username: 'newbie', email: 'newbie@test.com', passwordHash: 'x' });
const other = User.create({ username: 'other', email: 'other@test.com', passwordHash: 'x' });
const token = makeToken(user);
const guideDone = (id) => db.prepare('SELECT guide_done FROM users WHERE id = ?').get(id).guide_done;

// Send a request, logged in as `user` when withToken is true
const request = (method, url, withToken) =>
  fetch(baseUrl + url, {
    method,
    headers: withToken ? { Authorization: `Bearer ${token}` } : {},
  });

test('PUT /api/me/guide returns 401 when not logged in', async () => {
  const res = await request('PUT', '/me/guide', false);
  assert.equal(res.status, 401);
  assert.equal(guideDone(user.id), 0);
});

test('GET /api/me returns guideDone 0 before the guide is completed', async () => {
  const res = await request('GET', '/me', true);
  assert.equal(res.status, 200);
  assert.equal((await res.json()).guideDone, 0);
});

test('PUT /api/me/guide sets guide_done to 1 for the logged in user', async () => {
  const res = await request('PUT', '/me/guide', true);
  assert.equal(res.status, 200);
  assert.equal(guideDone(user.id), 1);
});

test("PUT /api/me/guide does not change another user's guide_done", () => {
  assert.equal(guideDone(other.id), 0);
});

test('GET /api/me returns guideDone 1 after the guide is completed', async () => {
  const res = await request('GET', '/me', true);
  assert.equal((await res.json()).guideDone, 1);
});
// [GenAI Use] LLM Response End
// [GenAi Use] Reflection: Tests appear to be comprehensive in checking that status of guideDone, and checks that a token accompanies the request. I will change the syntax so it is more apparent which requests have tokens but the test themsleves mostly cover appropriate cases.

test('GET /api/me returns 401 when not logged in', async () => {
  const res = await request('GET', '/me', false);
  assert.equal(res.status, 401);
});

test('GET /api/me doesnt return password hash', async() => {
  const res = await request('GET', '/me', true);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.password_hash, undefined);
});

test('PUT /api/me/guide a second time still returns 200 and keeps guide_done at 1', async () => {
  const res = await request('PUT', '/me/guide', true);
  assert.equal(res.status, 200);
  assert.equal(guideDone(user.id), 1);
});