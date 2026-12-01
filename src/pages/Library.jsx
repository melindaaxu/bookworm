import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { formatDateTime } from "../formatDate.js";

import { api } from "../api";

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
          You haven’t ranked any books yet. <Link to="/">Search for a book</Link> to get
          started.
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
