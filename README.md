# Bookworm

Bookworm is a social book-ranking app. Search for books, rank them through head-to-head comparisons, and see what your friends have ranked. The app uses React and Vite, an Express API, SQLite, and Open Library for book search.

## Quick start

Use Node.js 22.12 or later. Run these commands from the repository root.

1. Install the frontend and backend dependencies.

   ```sh
   npm ci
   npm ci --prefix server
   ```

2. Generate a signing key and copy the output into `server/.env` as its `JWT_SECRET` line. If the file already has a key, use the existing one.

   ```sh
   node -e "console.log('JWT_SECRET=' + require('node:crypto').randomBytes(32).toString('hex'))"
   ```

3. To load demo data, run the seed command. **Seeding replaces existing local accounts, books, and rankings.**

   ```sh
   npm run seed --prefix server
   ```

4. Run `npm start` to start both servers and open [http://localhost:5173](http://localhost:5173). If you loaded the demo data, log in as `erika` with password `password123` (one of our existing seeded users). You can also create an account from the signup page to follow your own flow.

## Try Bookworm

1. Open **New post**, search for a book, and choose how you felt about it. You can add a written review before confirming.
2. If the app asks which book you prefer, pick one. Your first book is ranked immediately. **My Books** shows your ranked list and scores out of 10. The top book scores 10.0, and each position below it drops by 10 divided by the number of ranked books, before rounding.
3. Use **Friends** to find and follow other readers. Their recent rankings appear on your **Home** feed. You will also be recommended books based on your friends' rankings.

## Run tests

- **Backend** — Run `npm test --prefix server`. The seed checks expect a freshly seeded local database.
- **End to end** — Run `npx playwright install chromium` once, then `npm run test:e2e`. The two browser tests cover first-book ranking and head-to-head ranking using an in-memory database.

## Architecture Diagrams

### SQLite data model

Each ranking links one reader to one book and stores that reader's position, sentiment, and optional review. A reader can rank many books, and a book can appear in many readers' lists. Each friendship records a follower and the reader they follow. The diagram shows the fields relevant to these relationships. [SQLite schema](server/db.js)

![SQLite entity relationship diagram showing users, books, rankings, and directed friendships](docs/ERD_diagram.png)

### Book search sequence

On Home, the browser searches Open Library directly. If the search returns no matches, the browser shows an empty-results message. When a reader selects a result, the Express API uses its Open Library ID (`ol_key`) to save or match it in SQLite. The browser uses the returned Bookworm ID (`books.id`) to open the book page. The rankings table references that same ID. [Search client](src/api/openLibrary.js) · [Book API](server/routes/books.js)

![Book search sequence diagram with separate branches for matching books and no matches](docs/Sequence_diagram.png)
