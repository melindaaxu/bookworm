import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { searchBooks } from "../api/openLibrary.js";

export default function BookSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);
  const controllerRef = useRef(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;

    // Cancel any search still in flight so an old response can't overwrite this one
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    setLoading(true);
    setError("");
    try {
      setResults(await searchBooks(q, controller.signal));
      setSearched(true);
    } catch (err) {
      if (err.name === "AbortError") return;
      setError(err.message);
    } finally {
      if (controllerRef.current === controller) setLoading(false);
    }
  };

  return (
    <section aria-label="Book search">
      <form onSubmit={handleSubmit}>
        <label htmlFor="book-search">Search for a book</label>{" "}
        <input
          id="book-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title or author"
        />{" "}
        <button type="submit" disabled={loading}>Search</button>
      </form>

      <div aria-live="polite">
        {loading && <p>Searching...</p>}
        {error && <p>{error}</p>}
        {searched && !loading && !error && results.length === 0 && (
          <p>No books found.</p>
        )}
      </div>

      <ul>
        {results.map((book) => (
          <li key={book.id}>
            {book.coverUrl && (
              <img src={book.coverUrl} alt="" width="40" />
            )}{" "}
            <Link to={`/books/${encodeURIComponent(book.id)}`}>{book.title}</Link>
            {" – "}
            {book.authors.length ? book.authors.join(", ") : "Unknown author"}
            {book.year ? ` (${book.year})` : ""}
          </li>
        ))}
      </ul>
    </section>
  );
}
