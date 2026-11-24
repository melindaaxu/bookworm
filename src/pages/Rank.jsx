import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { api } from "../api";

export default function Rank() {
  const { bookId } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [list, setList] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // skip results that arrive after we've left this book
    let ignore = false;

    Promise.all([api(`/books/${encodeURIComponent(bookId)}`), api("/rankings/me")])
      .then(([bookData, myList]) => {
        if (ignore) return;
        setBook(bookData);
        // Leave this book out, so each gap's number is the spot it will land in
        setList(myList.filter((b) => b.id !== bookData.id));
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

  const placeButton = (position) => (
    <button type="button" className="button-link" onClick={() => placeAt(position)}>
      Put it here (#{position})
    </button>
  );

  return (
    <>
      <h1>Rank {book.title}</h1>
      <p>Pick where it goes in your list. #1 is your favorite.</p>

      <ol className="library-list">
        {list.map((other, i) => (
          <li key={other.id}>
            {placeButton(i + 1)}
            <span className="library-rank">{i + 1}</span>
            <span className="search-text">
              <strong>{other.title}</strong>
              <small>{other.author || "Unknown author"}</small>
            </span>
          </li>
        ))}
      </ol>
      {placeButton(list.length + 1)}

      <p>
        <Link to={`/books/${book.id}`}>Back to book details</Link>
      </p>
    </>
  );
}
