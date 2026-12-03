# Bookworm

## Setup
```
npm install
npm install --prefix server
```

# Seed the database
```
npm run seed --prefix server
```

# Run
Run in separate terminals with
```
npm run dev
```
```
npm run dev --prefix server
```

NEED TO ADD INSTRUCTIONS FOR SETTING UP JWT KEY


# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Architecture Diagrams

### SQLite data model

Each ranking links one reader to one book and stores that reader's position, sentiment, and optional review. A reader can rank many books, and a book can appear in many readers' lists. Each friendship records a follower and the reader they follow. The diagram shows the fields relevant to these relationships. [SQLite schema](server/db.js)

![SQLite entity relationship diagram showing users, books, rankings, and directed friendships](docs/ERD_diagram.png)

### Book search sequence

On Home, the browser searches Open Library directly. When a reader selects a result, the Express API uses its Open Library ID (`ol_key`) to save or match it in SQLite. The browser uses the returned Bookworm ID (`books.id`) to open the book page. The rankings table references that same ID. [Search client](src/api/openLibrary.js) · [Book API](server/routes/books.js)

![Sequence diagram showing the browser searching Open Library and opening a selected book through the Bookworm backend](docs/Sequence_diagram.png)
