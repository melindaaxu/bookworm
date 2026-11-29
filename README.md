# Bookworm

Bookworm is a social book-ranking site. Instead of giving books star
ratings, you rank them against each other: when you add a book, you say
whether you loved it, thought it was fine, or didn't like it, then answer
a few "which do you like more?" questions until it lands in the right spot
in your list. Your score for each book (out of 10) comes from its position.
Your home feed shows what you ranked last, what your friends ranked
recently, and a book recommended from your friends' lists.

The frontend is React + Vite, and the backend is an Express API with a
local SQLite database. Book search and covers come from
[Open Library](https://openlibrary.org).

## What you need

- **Node.js 22.12 or newer.** The database library (`better-sqlite3`)
  needs Node 22+, and Vite needs 22.12+. Check with `node -v`.
- **npm**, which comes with Node.
- **An internet connection** for book search and cover images. Everything
  else runs locally.

## Quick setup (one line)

From the repo root, first create the server's secret key (only needed
once, see [Create the secret key](#create-the-secret-key)):

```bash
node -e "const fs=require('fs'),f='server/.env';fs.existsSync(f)||fs.writeFileSync(f,'JWT_SECRET='+require('crypto').randomBytes(32).toString('hex')+'\n')"
```

Then this installs everything, seeds the database and starts the site:

```bash
npm install && npm install --prefix server && npm run seed --prefix server && npm start
```

When it's running, open **http://localhost:5173** and log in as
**erika** / **password123**. Press Ctrl+C once to stop both servers.
Next time, `npm start` on its own is enough.

The sections below do the same steps one at a time and explain each one.

> On Windows PowerShell 5 (the default on older Windows), `&&` doesn't
> work. Run the four commands in the second line one after another
> instead, or use Command Prompt, Git Bash or PowerShell 7.

## Setup

Install packages for the frontend (repo root) and the backend (`server/`):

```bash
npm install
cd server
npm install
```

## Create the secret key

The server signs login tokens with a secret key, `JWT_SECRET`, which it
reads from `server/.env`. **This key is not included in the repo and is
not created automatically**, so you need to create it once before using
the site.

From the repo root, run:

```bash
node -e "const fs=require('fs'),f='server/.env';fs.existsSync(f)||fs.writeFileSync(f,'JWT_SECRET='+require('crypto').randomBytes(32).toString('hex')+'\n')"
```

This creates `server/.env` containing `JWT_SECRET=` followed by 64
random characters. If `server/.env` already exists, it does nothing. The
command works in Bash, Command Prompt and PowerShell.

Any value works as the key, so you can also create `server/.env` by hand
with a single line like `JWT_SECRET=any-long-random-text`.

> If you skip this step, the site still loads, but signing up and logging
> in fail with "Something went wrong."

## Seed the database

The seed script creates the SQLite database and fills it with sample
users, books and rankings, so the site has something to show right away.
From inside `server/`:

```bash
npm run seed
```

You should see:

```
Seeded: users erika/sam/alex, 5 books, ranked lists with times
```

### Test accounts

You log in with the username, not the email.

| Username  | Password    | Email          | What they have                               |
|-----------|-------------|----------------|----------------------------------------------|
| **erika** | password123 | erika@test.com | Friends with sam and alex, has ranked 1 book |
| sam       | password123 | sam@test.com   | Has ranked 3 books, no friends               |
| alex      | password123 | alex@test.com  | Has ranked 3 books, no friends               |

erika is the only account with friends, so she's the only one whose feed
shows friend activity and friend-based recommendations.

> **Warning:** running `npm run seed` again deletes **everything** in the
> database, including accounts you signed up with, books you added and
> rankings you made, then recreates the sample data. Re-run it any time
> you want a clean start.

The seeded books were added by hand, so they show "No cover". Books you
add through search have covers.

## Start the site

The site needs **two servers running at the same time**: the API and the
website. The easiest way is one command from the repo root:

```bash
npm start
```

This runs both servers in one terminal. Their output is labelled `[api]`
and `[web]`, and Ctrl+C stops both.

To run them separately instead (useful if one of them is failing and you
want to see its output on its own), use two terminals:

**Terminal 1, the API** (from `server/`):

```bash
npm run dev
```

It prints `API running on http://localhost:3001`.

**Terminal 2, the website** (from the repo root):

```bash
npm run dev
```

Open the URL Vite prints, normally **http://localhost:5173**. Vite
forwards every `/api` request to the API on port 3001, so if the API
isn't running, the site loads but login and all data fail.

## Things to try

Log in as **erika** / **password123**.

1. **Home feed.** Shows the book erika just ranked (Pride and Prejudice),
   the newest ranking from her friends (alex ranking Station Eleven) and a
   recommended book her friends ranked that she hasn't, with the reason
   ("Ranked by alex and sam").
2. **Search for a book.** Type at least 3 characters into the search box
   at the top of Home. Results come from Open Library as you type. Picking
   one opens its book page.
3. **Make a post.** On a book page, click "Make a post about this book",
   or use **New post** in the nav bar. Choose how you felt about it, write
   an optional review, and submit.
4. **Rank it.** You'll be asked "Which do you like more?" between the new
   book and books already in your list. Each answer narrows down where it
   goes. You only compare against books you felt the same way about (a
   "loved" book always ranks above a "fine" one). Your very first book
   skips this step. At the end you see its rank and score.
5. **My Books.** Your full ranked list with scores. #1 is always 10.0 and
   the rest are spread evenly below it, so adding a book changes the
   scores of the books under it.
6. **Back on Home**, "You just ranked" now shows the book you added.

Other things that work: signing up a new account (a new account has no
friends, so its recommendation falls back to "Popular on Bookworm"),
logging out, and **Forgot Password?** on the login page. There's no email
service, so the reset code is printed in the API terminal.

## What data is stored, and where

### On your machine: the SQLite database

Everything is stored in one file, `server/bookworm.db`. It's created the
first time the API or the seed script runs, and it isn't in the repo.
SQLite also creates `bookworm.db-wal` and `bookworm.db-shm` next to it
while it's in use. Deleting all three and re-running the seed gives a
fresh database.

The database has four tables. Below is what each one holds right after
running the seed. Using the site adds more rows.

#### `users`

One row per account. Passwords are stored as bcrypt hashes, never in
plain text.

| id | username | email          | password_hash              |
|----|----------|----------------|----------------------------|
| 1  | erika    | erika@test.com | `$2b$12$...` (bcrypt hash) |
| 2  | sam      | sam@test.com   | `$2b$12$...` (bcrypt hash) |
| 3  | alex     | alex@test.com  | `$2b$12$...` (bcrypt hash) |

Also stored: `bio` (empty for the seeded users), `reset_code` and
`reset_expires` (only set while a password reset is in progress) and
`created_at`.

#### `books`

Every book anyone has picked from search. Each book is stored once and
shared by all users.

| id | title               | author                | year | ol_key | cover_id |
|----|---------------------|-----------------------|------|--------|----------|
| 1  | The Hobbit          | J. R. R. Tolkien      | 1937 | NULL   | NULL     |
| 2  | Dune                | Frank Herbert         | 1965 | NULL   | NULL     |
| 3  | Pride and Prejudice | Jane Austen           | 1813 | NULL   | NULL     |
| 4  | Circe               | Madeline Miller       | 2018 | NULL   | NULL     |
| 5  | Station Eleven      | Emily St. John Mandel | 2014 | NULL   | NULL     |

`ol_key` is the book's Open Library id (like `OL45804W`) and `cover_id`
is its Open Library cover. Both are `NULL` for the seeded books because
they were added by hand, which is why they show "No cover". Books added
through search have both. There is also a `description` column, which
is currently always empty.

#### `friendships`

Who follows whom. Each row is one direction: erika following sam doesn't
mean sam follows erika.

| user_id   | friend_id | Meaning            |
|-----------|-----------|--------------------|
| 1 (erika) | 2 (sam)   | erika follows sam  |
| 1 (erika) | 3 (alex)  | erika follows alex |

#### `rankings`

One row per user per book. `position` is where the book sits in that
user's list (1 = favorite).

| user_id   | book_id                 | position | ranked_at      |
|-----------|-------------------------|----------|----------------|
| 2 (sam)   | 1 (The Hobbit)          | 1        | 5 days ago     |
| 2 (sam)   | 2 (Dune)                | 2        | 4 days ago     |
| 2 (sam)   | 4 (Circe)               | 3        | 2 hours ago    |
| 3 (alex)  | 2 (Dune)                | 1        | 3 days ago     |
| 3 (alex)  | 1 (The Hobbit)          | 2        | 2 days ago     |
| 3 (alex)  | 5 (Station Eleven)      | 3        | 30 minutes ago |
| 1 (erika) | 3 (Pride and Prejudice) | 1        | 10 minutes ago |

The `ranked_at` times are set relative to when you ran the seed, so they
age as time passes. Each ranking also has a `sentiment` (`loved`, `fine`
or `disliked`) and `review` text, which come from the post form. The
seeded rankings have neither: `sentiment` is `NULL` and `review` is
empty.

Scores out of 10 aren't stored. They're calculated from positions each
time a list is shown.

### In your browser

Only your **login token**, saved in `localStorage` under the key `token`.
It proves who you are to the API and expires after 7 days. Logging out
deletes it. Nothing else is stored in the browser.

### From Open Library (needs internet)

- **Search results.** The search box calls Open Library directly from the
  browser. Nothing is saved until you pick a result.
- **Cover images.** Loaded from `covers.openlibrary.org` every time a
  cover is shown. Only the cover's id is stored locally.

When you pick a search result, its title, author, year and ids are copied
into the local `books` table. From then on, book pages, rankings, My Books
and the feed all read from the local database, so they work without
internet (just without covers).
