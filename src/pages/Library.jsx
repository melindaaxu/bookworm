import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDateTime } from "../formatDate.js";

import { api } from "../api";

/*
[GenAI Use]: Claude Opus 5.5 --> Role: Frontend React developer
Context: src/pages/Library.jsx is the "My books" page. GET /api/rankings/me returns the logged-in user's ranked list,
ordered by position, with each book's title, author, year and cover id.
Prompt: Build the My Books page so it fetches the user's ranked list and shows it as a numbered list with the cover,
title (linking to the book page), author and year. Handle loading, errors and an empty list.

LLM response start:
*/
export default function Library() {
  const [books, setBooks] = useState(null); // null while loading
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false; // skip results that arrive after we've left the page

    api("/rankings/me")
      .then((data) => {
        if (!ignore) setBooks(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <>
      <h1>My books</h1>

      {error && <p className="error-text">{error}</p>}
      {!error && !books && <p>Loading…</p>}
      {books && books.length === 0 && (
        <p>
          You haven’t ranked any books yet. <Link to="/">Search for a book to get started. </Link>
        </p>
      )}

      {books && books.length > 0 && (
        <ol className="library-list">
          {books.map((book) => (
            <li key={book.id}>
              <span className="library-rank">{book.position}</span>
              {book.coverId ? (
                <img
                  src={`https://covers.openlibrary.org/b/id/${book.coverId}-S.jpg`}
                  alt=""
                />
              ) : (
                <span className="search-thumb-empty" />
              )}
              <span className="search-text">
                <Link to={`/books/${book.id}`}>{book.title}</Link>
                <small>
                  {book.author || "Unknown author"}
                  {book.year ? ` · ${book.year}` : ""}
                  {` · Score ${book.score.toFixed(1)}`}
                  {book.rankedAt && ` · Posted ${formatDateTime(book.rankedAt)}`}
                </small>
              </span>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
//[GenAI Use] LLM response end:
//Reflection: The LLM's component covers the loading, error and empty states, and the ignore flag stops a late response from
//updating the page after the user leaves. I reused our existing search-thumb CSS classes so it matches the search results styling.
