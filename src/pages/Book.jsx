import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import BookInfo from '../components/BookInfo.jsx';
// import FriendRankings from '../components/FriendRankings.jsx'; // commented out until the component is committed
import RankingList from '../components/RankingList.jsx';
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

      {/* Ranking happens through a post, so send people to the New post page */}
      <Link to="/review">{myRank ? 'Post a new review' : 'Rank this book'}</Link>

      <div className="book-sections">
        <RankingList rankings={book.latestRankings} />
        {/* <FriendRankings rankings={book.friendRankings} /> */}
      </div>
    </>
  );
}