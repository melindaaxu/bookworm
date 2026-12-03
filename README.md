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

_____________________________________
## State Diagrams
The main entities that interact with one another in our website are Users and Books.

A user is a person who uses Bookworm to find and rank books, as well as find fellow users who enjoy reading just like them. Important information include their login information, as well as a log of the books they've previously ranked, which allows them to cross-examine their book taste with other users.  

A book is an item that a person can rank in their personal lists. Important information include basic identifiers of the book (which include title, author, and genre), as well as where they lie within a user's personal ranking.

Here is an image of what data a User and a Book should contain, and how they interaction with one another:
![Entity Relationship Diagram between Users and Books](docs/ERD_diagram.png)

--------------
In order to be able to rank a book, a user must first be able to search up the book they want to rank. 

In order for said function to work, the book must first exist in the database (through an API call). Secondly, the call must match the title of the book. If the call fails, the website must display display an error message, stating that the book was unable to be called

Instead of throwing a tradition 404 error at the user, the backend will gracefully handle the error, and in its place, print that no such book can be found in the search bar. 

Here is a diagram of what searching up a book should work:
![Sequence Diagram for searching up a book](docs/Sequence_diagram.png)
