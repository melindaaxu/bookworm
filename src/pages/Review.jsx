import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import BookSearch from "../components/BookSearch.jsx";
import { getBook } from "../api/openLibrary.js";

const SENTIMENTS = [
  { value: "loved", label: "I loved it" },
  { value: "fine", label: "It was fine" },
  { value: "disliked", label: "I didn't like it" },
];

export default function Review() {
  const { bookId } = useParams(); // set when coming from a book page's "Create post"

  const [book, setBook] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [sentiment, setSentiment] = useState("");
  const [text, setText] = useState("");
  const [saveError, setSaveError] = useState("");
  const navigate = useNavigate();

  // Pre-select the book we came from, which also fills the search box with its title
  useEffect(() => {
    if (!bookId) return;
    const controller = new AbortController();
    getBook(bookId, controller.signal)
      .then(setBook)
      .catch((err) => {
        if (err.name !== "AbortError") setLoadError(err.message);
      });
    return () => controller.abort();
  }, [bookId]);

  // Save the book, then rank it. The sentiment and text are saved with the ranking.
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { id } = await api("/books", {
        method: "POST",
        body: {
          olKey: book.id,
          title: book.title,
          author: book.authors.join(", "),
          year: Number.isInteger(book.year) ? book.year : null,
          coverId: Number.isInteger(book.coverId) ? book.coverId : null,
        },
      });
      navigate(`/rank/${id}`, { state: { sentiment, review: text.trim() } });
    } catch (err) {
      setSaveError(err.message);
    }
  };

  return (
    <>
      <h1>Create a post</h1>

      <BookSearch
        key={book?.id ?? "none"} // reset the box to the chosen book's title when it changes
        defaultQuery={book?.title ?? ""}
        onSelect={(picked) => {
          setBook(picked);
          setSaveError("");
        }}
      />
      {loadError && <p className="error-text">{loadError}</p>}

      {book && (
        <form className="review-form" onSubmit={handleSubmit}>
          <div className="review-book">
            {book.coverUrl ? (
              <img src={book.coverUrl} alt="" width="60" />
            ) : (
              <div className="book-cover-empty review-cover-empty">No cover</div>
            )}
            <div>
              <strong>{book.title}</strong>
              <p>{book.authors.length ? book.authors.join(", ") : "Unknown author"}</p>
            </div>
          </div>

          <fieldset className="sentiment-options">
            <legend>How did you feel about it?</legend>
            {SENTIMENTS.map((s) => (
              <label key={s.value} className={sentiment === s.value ? "selected" : ""}>
                <input
                  type="radio"
                  name="sentiment"
                  value={s.value}
                  checked={sentiment === s.value}
                  onChange={() => setSentiment(s.value)}
                />
                {s.label}
              </label>
            ))}
          </fieldset>

          <label className="review-text">
            <span>
              Your thoughts <span className="optional">(optional)</span>
            </span>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={5}
              maxLength={2000}
              placeholder="What stood out to you?"
            />
          </label>

          {saveError && <p className="error-text">{saveError}</p>}

          <button type="submit" className="button-link" disabled={!sentiment}>
            Confirm
          </button>
        </form>
      )}
    </>
  );
}
