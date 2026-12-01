import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import BookInfo from '../components/BookInfo.jsx';
import FriendRankings from '../components/FriendRankings.jsx';
import RankingList from '../components/RankingList.jsx';
import { formatDateTime } from '../formatDate.js';
import './Book.css';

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

  // Take this book off your list (its review goes with it). The books below move up one.
  const removeReview = async () => {
    if (!window.confirm(`Remove your review of ${book.title}? This also takes it off your ranked list.`)) {
      return; // canceled: nothing changes
    }
    try {
      await api(`/books/${book.id}/ranking`, { method: 'DELETE' });
      setBook(await api(`/books/${book.id}`)); // reload so the page shows it's no longer ranked
    } catch (err) {
      setError(err.message);
    }
  };

  if (error) return <p className="error-text">{error}</p>;
  if (!book) return <p>Loading…</p>;

  const { myRank } = book;

  return (
    <>
      <BookInfo book={book} />

      <p>
        {myRank
          ? `Your ranking: #${myRank.position} of ${myRank.total} · Score ${myRank.score.toFixed(1)}`
          : 'You haven’t ranked this book yet.'}
      </p>
      {myRank?.review && <blockquote className="my-review">“{myRank.review}”</blockquote>}
      {myRank?.rankedAt && (
        <p className="posted-on">
          Posted on <time dateTime={myRank.rankedAt}>{formatDateTime(myRank.rankedAt)}</time>
        </p>
      )}
      {myRank && (
        <button type="button" className="remove-review" onClick={removeReview}>
          Remove review
        </button>
      )}

      {/* Ranking happens through a post: this opens New post with this book already picked */}
      <Link to={`/review/${book.id}`}>{myRank ? 'Re-rank this book' : 'Rank this book'}</Link>

      <div className="book-sections">
        <RankingList rankings={book.latestRankings} />
        <FriendRankings rankings={book.friendRankings} />
      </div>
    </>
  );
}