import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import { api } from '../api';
import BookInfo from '../components/BookInfo.jsx';
// import FriendRankings from '../components/FriendRankings.jsx'; // temporarily commented out until component exists

export default function Book() {
  const { bookId } = useParams();
  const [book, setBook] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // skip results that arrive after we've left this book
    setBook(null);
    setError('');

    api(`/books/${encodeURIComponent(bookId)}`)
      .then((data) => {
        if (!ignore) setBook(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, [bookId]);

  if (error) return <p className="error-text">{error}</p>;
  if (!book) return <p>Loading…</p>;

  return (
    <>
      <BookInfo book={book} />

      <p>
        {book.myRank
          ? `Your ranking: #${book.myRank.position} of ${book.myRank.total} · Score ${book.myRank.score.toFixed(1)}`
          : "You haven’t ranked this book yet."}
      </p>
      {/* Ranking only happens through a post; this opens New post with this book picked */}
      <Link to={`/review/${book.id}`} className="button-link">
        {book.myRank ? "Re-rank it in a new post" : "Make a post about this book"}
      </Link>

      {/* <FriendRankings rankings={book.friendRankings} /> */}
    </>
  );
}