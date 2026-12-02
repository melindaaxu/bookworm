import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'feed_tests'));
process.env.DB_FILE = path.join(tmpDir, 'test.db');
const { default: db } = await import('../db.js');
const { default: User } = await import('../models/User.js');
const { default: Book } = await import('../models/Book.js');


//runs seed on temp db
await import('../seed.js');

after(() => {
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const erika = User.idByUsername('erika');

test('feed shows most recent ranking', () => {
    const feed = Book.friendActivity(erika);
    assert.equal(feed[0].username, 'alex');
    assert.equal(feed[0].title, 'Station Eleven');
});

test('feed shows readers rankings newest first', () => {
    const feed = Book.friendActivity(erika).map((r) => `${r.username}, ${r.title}`);
    assert.deepEqual(feed, [
        'alex, Station Eleven',
        'sam, Circe',
        'alex, The Hobbit', 
        'alex, Dune',
        'sam, Dune',
    ]);
});

test('feed only shows 5 rankings', () => {
    assert.equal(Book.friendActivity(erika).length, 5);
});

test('feed leaves out readers erika does not follow', () => {
    const names = Book.friendActivity(erika).map((r) => r.username);
    assert.ok(!names.includes('jo'));
});

test('erika is left out of her own friends feed', () => {
    const names = Book.friendActivity(erika).map((r) => r.username);
    assert.ok(!names.includes('erika'));
});