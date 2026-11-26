import BookSearch from "../components/BookSearch.jsx";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import BookSearch from '../components/BookSearch.jsx';
import FeedCard from '../components/FeedCard.jsx';
import { timeAgo } from '../timeAgo.js';
import './Home.css';

function EmptyCard({ label, children }) {
  return (
    <article className="feed-card feed-card--empty">
      <p className="feed-card-label">{label}</p>
      <p>{children}</p>
    </article>
  );
}

export default function Home() {
  const [me, setMe] = useState(null);
  const [feed, setFeed] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;

    Promise.all([api('/me'), api('/feed')])
      .then(([meData, feedData]) => {
        if (ignore) return;
        setMe(meData);
        setFeed(feedData);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, []);

  const { justRanked, friendPost, recommended } = feed || {};

  return (
    <div className="home">
      {/* Top bar: search on the left, your profile on the right */}
      <header className="topbar">
        <BookSearch />
        {me && (
          <Link to="/me/books" className="topbar-profile" aria-label="Your profile">
            <span className="topbar-avatar">{me.username[0].toUpperCase()}</span>
            <span className="topbar-name">{me.username}</span>
          </Link>
        )}
      </header>

      <div className="feed">
        <h1>Your feed</h1>
        {error && <p className="error-text">{error}</p>}
        {!feed && !error && <p>Loading…</p>}

        {feed && (
          <>
            {/* 1. The book you just ranked */}
            {justRanked ? (
              <FeedCard
                label="You just ranked"
                book={justRanked}
                note={`You put it at #${justRanked.position} of ${justRanked.total} · ${timeAgo(justRanked.rankedAt)}`}
              />
            ) : (
              <EmptyCard label="You just ranked">
                You haven’t ranked a book yet. Search above to add your first.
              </EmptyCard>
            )}

            {/* 2. The newest ranking from a friend */}
            {friendPost ? (
              <FeedCard
                label="Latest from your friends"
                book={friendPost}
                note={`${friendPost.username} ranked it #${friendPost.position} of ${friendPost.total} · ${timeAgo(friendPost.rankedAt)}`}
              />
            ) : (
              <EmptyCard label="Latest from your friends">
                Nothing yet. When your friends rank books, the newest one shows up here.
              </EmptyCard>
            )}

            {/* 3. A book picked for you */}
            {recommended ? (
              <FeedCard
                label="Recommended for you"
                book={recommended}
                note={recommended.reason}
              />
            ) : (
              <EmptyCard label="Recommended for you">
                You’ve ranked every book we know about. Search above to add more.
              </EmptyCard>
            )}
          </>
        )}
      </div>
    </div>
  );
}