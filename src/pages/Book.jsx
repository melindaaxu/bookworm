import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getBook } from "../api/openLibrary.js";

export default function Book() {
  const { bookId } = useParams();
  // Remember which book ID the result is for; while it doesn't match the URL, we're loading
  const [result, setResult] = useState({ id: null, book: null, error: "" });

  useEffect(() => {
    // Cancel this request if the user leaves or opens a different book
    const controller = new AbortController();

    getBook(bookId, controller.signal)
      .then((book) => setResult({ id: bookId, book, error: "" }))
      .catch((err) => {
        if (err.name !== "AbortError") setResult({ id: bookId, book: null, error: err.message });
      });

    return () => controller.abort();
  }, [bookId]);

  if (result.id !== bookId) return <p>Loading book...</p>;

  const { book, error } = result;
  if (error) {
    return (
      <>
        <p>{error}</p>
        <Link to="/">Back to search</Link>
      </>
    );
  }

  return (
    <>
      <Link to="/">← Back to search</Link>
      <article className="book-detail">
        {book.coverUrl ? (
          <img className="book-cover" src={book.coverUrl} alt={`Cover of ${book.title}`} />
        ) : (
          <div className="book-cover book-cover-empty">No cover</div>
        )}

        <div className="book-info">
          <h1>{book.title}</h1>
          <p className="book-authors">
            {book.authors.length ? book.authors.join(", ") : "Unknown author"}
          </p>
          {book.description && <p className="book-description">{book.description}</p>}

          <Link className="button-link" to={`/review/${encodeURIComponent(bookId)}`}>
            Create post
          </Link>
        </div>
      </article>
    </>
  );
}
