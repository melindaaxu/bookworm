import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os, { userInfo } from 'node:os';
import path from 'node:path';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bookworm-guide-route-test-'));
process.env.DB_FILE = path.join(tmpDir, 'test.db');
const { default: db } = await import('../db.js');
const { default: User } = await import('../models/User.js');
const { default: Book } = await import('../models/Book.js');

after(() => {
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const me = User.create({ username: 'me', email: 'me.com', passwordHash: 'hash'});
const ben = User.create({ username: 'ben', email: 'ben.com', passwordHash: 'hash'});
const frank = User.create({ username: 'frank', email: 'frank.com', passwordHash: 'hash'});

User.follow(me, ben);
User.follow(me, frank);