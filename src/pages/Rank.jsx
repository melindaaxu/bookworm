import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { api } from "../api";

export default function Rank() {
  const { bookId } = useParams();
  const navigate = useNavigate();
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
        setBook(bookData);
        // Leave this book out so it never gets compared against itself
        const others = myList.filter((b) => b.id !== bookData.id);
        setList(others);
        setLo(0);
        setHi(others.length);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [bookId]);

  // Save the spot (1 = favorite), then show the updated list
  const placeAt = async (position) => {
    try {
      await api(`/books/${book.id}/ranking`, { method: "PUT", body: { position } });
      navigate("/me/books");
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) return <p className="error-text">{error}</p>;
  if (!book || !list) return <p>Loading…</p>;

  // Nothing to compare against yet: it just becomes #1
  if (list.length === 0) {
    return (
      <>
        <h1>Rank {book.title}</h1>
        <p>This will be the first book in your list.</p>
        <button type="button" className="button-link" onClick={() => placeAt(1)}>
          Add to my list
        </button>
      </>
    );
  }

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
