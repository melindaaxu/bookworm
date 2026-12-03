import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import BookSearch from "../components/BookSearch.jsx";


// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: React developer. Context: my app allows users to search for books using Open Library and rank them. Users make a post about a book they have read, which is then used to rank it in their list. Task: in src/pages/Review.jsx, create the UI for the page where users make a post. It should use the existing BookSearch component to pick a book, then show the chosen book's cover, title, and authors. Below that, show options for how they felt about the book (loved, fine, or disliked), a text box to optionally write their thoughts, and a Confirm button. Criteria: match the styling of the rest of the site. Do not change files besides Review.jsx. Write the code and keep it minimal."
// [GenAI Use] LLM Response Start
const SENTIMENTS = [
  { value: "loved", label: "I loved it" },
  { value: "fine", label: "It was fine" },
  { value: "disliked", label: "I didn't like it" },
];

export default function Review() {
  const { bookId } = useParams(); // our database id, set when coming from a book page's "Make a post"

  const [book, setBook] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [sentiment, setSentiment] = useState("");
  const [text, setText] = useState("");
  const [saveError, setSaveError] = useState("");
  const navigate = useNavigate();

 

  // Pre-select the book we came from, which also fills the search box with its title
  useEffect(() => {
    if (!bookId) return;
    let ignore = false; // skip results that arrive after we've left this book

    api(`/books/${encodeURIComponent(bookId)}`)
      .then((saved) => {
        if (ignore) return;
        // Re-ranking: start from what you said last time
        if (saved.myRank) {
          setSentiment(saved.myRank.sentiment ?? "");
          setText(saved.myRank.review ?? "");
        }
        // Same shape as a search result, plus dbId since it's already saved
        setBook({
          dbId: saved.id,
          id: saved.olKey,
          title: saved.title,
          authors: saved.author ? [saved.author] : [],
          year: saved.year,
          coverId: saved.coverId,
          coverUrl: saved.coverId
            ? `https://covers.openlibrary.org/b/id/${saved.coverId}-M.jpg`
            : null,
        });
      })
      .catch((err) => {
        if (!ignore) setLoadError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [bookId]);

  // Save the book, then rank it. The sentiment and text are saved with the ranking.
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // A book picked from search isn't saved yet; one from a book page already is
      const id =
        book.dbId ??
        (
          await api("/books", {
            method: "POST",
            body: {
              olKey: book.id,
              title: book.title,
              author: book.authors.join(", "),
              year: Number.isInteger(book.year) ? book.year : null,
              coverId: Number.isInteger(book.coverId) ? book.coverId : null,
            },
          })
        ).id;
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
        showFilters={!book} // hide filters once a book is picked for ranking ([GenAI Use] Claude Opus 5.5, see showFilters note in BookSearch.jsx)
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
  // [GenAI Use] LLM Response End
  // [GenAI Use] Reflection: Code was a good jumping off point, but I changed the arrangment of some of the elements within ui. Based off testing, the code correctly made a form to submit a review that allows submission upon a sentiment with an optional statement. Also Melinda later rewrote book loading in useEFfect and body of handleSubmit
}
