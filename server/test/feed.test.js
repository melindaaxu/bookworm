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

//erikas friends have more than 5 posts but only the 5 most recent are shown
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

//sam is only friends with erika who has 2 rankings
test('sam sees erikas two rankings', () => {
    const sam = User.idByUsername('sam');
    assert.equal(Book.friendActivity(sam).length, 2);
})

test('jo follows nobody so his feed is empty', () => {
    const jo = User.idByUsername('jo');
    assert.equal(Book.friendActivity(jo).length, 0);
})

// the link for finding friends is not shown, rather Nothing yet text is displayed
test('following someone with no rankings gives an empty feed', () => {
    const newUser = User.create({ username: 'new', email: 'new@new', passwordHash: 'new' }).id
    const otherUser = User.create({ username: 'o', email: 'o@new', passwordHash: 'new' }).id
    User.follow(newUser, otherUser);

    assert.equal(User.following(newUser).length, 1);
    assert.deepEqual(Book.friendActivity(newUser), []);
})


test('alex is following someone so he gets no follow link but his feed is empty', () => {
    const alex = User.idByUsername('alex');
    assert.equal(User.following(alex).length, 1);
    assert.deepEqual(Book.friendActivity(alex), []);
})