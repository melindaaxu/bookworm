import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import { api } from "../api";

// Better feelings rank higher: every loved book sits above every "fine" one, and so on
const ORDER = { loved: 0, fine: 1, disliked: 2 };

export default function Rank() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  // Set when coming from New post: { sentiment, review }
  const { sentiment, review } = useLocation().state ?? {};
  const [book, setBook] = useState(null);
  const [list, setList] = useState(null);
  // The spot is somewhere from lo to hi (0 = above your favorite); each answer halves the range
  const [lo, setLo] = useState(0);
  const [hi, setHi] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    // skip results that arrive after we've left this book
    let ignore = false;

    Promise.all([api(`/books/${encodeURIComponent(bookId)}`), api("/rankings/me")])
      .then(([bookData, myList]) => {
        if (ignore) return;
        // Leave this book out so it never gets compared against itself
        const others = myList.filter((b) => b.id !== bookData.id);

        // Only compare against books you felt the same about
        let start = 0;
        let end = others.length;
        if (sentiment) {
          others.forEach((b, i) => {
            if (!b.sentiment) return; // ranked before reviews existed
            if (ORDER[b.sentiment] < ORDER[sentiment]) start = i + 1; // felt better: stays above
            if (ORDER[b.sentiment] > ORDER[sentiment]) end = Math.min(end, i); // felt worse: stays below
          });
          start = Math.min(start, end);
        }

        // Nothing to compare against (like your very first book): place it right away
        if (start === end) {
          placeAt(start + 1);
          return;
        }

        setBook(bookData);
        setList(others);
        setLo(start);
        setHi(end);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [bookId]);

  // Save the spot (1 = favorite) plus any review, then show the updated list
  async function placeAt(position) {
    try {
      await api(`/books/${encodeURIComponent(bookId)}/ranking`, {
        method: "PUT",
        body: { position, sentiment, review },
      });
      navigate("/me/books");
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <p className="error-text">{error}</p>;
  if (!book || !list) return <p>Loading…</p>;

  // Compare with the book in the middle of the range
  const mid = Math.floor((lo + hi) / 2);
  const other = list[mid];

  const pick = (preferNew) => {
    const newLo = preferNew ? lo : mid + 1;
    const newHi = preferNew ? mid : hi;
    if (newLo === newHi) {
      placeAt(newLo + 1);
    } else {
      setLo(newLo);
      setHi(newHi);
    }
  };

  return (
    <>
      <h1>Rank {book.title}</h1>
      <p>Which do you like more?</p>

      <div className="rank-choices">
        <Choice book={book} onClick={() => pick(true)} />
        <Choice key={other.id} book={other} onClick={() => pick(false)} />
      </div>

      <p>
        <Link to={`/books/${book.id}`}>Back to book details</Link>
      </p>
    </>
  );
}

// One side of the comparison: the cover with the title under it
function Choice({ book, onClick }) {
  return (
    <button type="button" className="rank-choice" onClick={onClick}>
      {book.coverId ? (
        <img src={`https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`} alt="" />
      ) : (
        <span className="book-cover-empty">No cover</span>
      )}
      <strong>{book.title}</strong>
    </button>
  );
}
