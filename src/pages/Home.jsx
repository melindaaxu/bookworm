import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import BookSearch from '../components/BookSearch.jsx';
import FeedCard, { FeedEntry } from '../components/FeedCard.jsx';
import { timeAgo } from '../timePassed.js';
import './Home.css';
import QuickStartGuide from '../components/QuickStartGuide.jsx';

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
  const [helpOpen, setHelpOpen] = useState(false); //true when guide is reopened with the help button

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

  const { justRanked, friendActivity = [], followingCount, recommended, trending = [] } = feed || {};


  // sets guide to be done so it is not shown again
  //if setting guide_done to 1 fails, log an error and the guide will end up showing again
  const finishGuide = () => {
    setHelpOpen(false);
    if (me.guideDone) return; // if guide is done it was reopened with help and so we do not need to change the value of guide_done in db
    setMe((current) => ({ ...current, guideDone: 1}));
    api('/me/guide', { method: 'PUT' }).catch((err) => console.error('could not save guide status:', err.message));
  }

  return (
    <div className="home">
      {me && (!me.guideDone || helpOpen) && <QuickStartGuide onFinish={finishGuide} />}

      <button type = "button" className="help-button" onClick={() => setHelpOpen(true)}>
        Help
      </button>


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

            {/* 2. The newest rankings from friends */}

            {followingCount === 0 ? (
              <EmptyCard label="Latest from your friends">
                You're not following anyone yet. <Link to="/friends">Find readers to follow</Link>
              </EmptyCard>
            ) : friendActivity.length ? (
              <article className="feed-card">
                <p className="feed-card-label">Latest from your friends</p>{
                  friendActivity.map((item) => (
                    <FeedEntry
                      key={`${item.username}-${item.id}`}
                      book={item}
                      note={`${item.username} ranked it #${item.position} of ${item.total} · ${timeAgo(item.rankedAt)}`}
                    />
                  ))}
              </article>
            ) : (
              <EmptyCard label="Latest from your friends">
                Nothing yet. When your friends rank books, the newest ones show up here.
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

            {/* 4. Trending books: most ranked in the past 7 days */}
            <section className="feed-card trending">
              {trending.length > 0 ? (
                <>
                  <h2>Trending Books</h2>
                  <p className="trending-sub">Top 10 most ranked in the past 7 days</p>
                  <ol className="trending-list">
                    {trending.map((b) => (
                      <li key={b.id}>
                        <Link to={`/books/${b.id}`} className="trending-title">
                          {b.title}
                        </Link>
                        <span className="trending-meta">
                          {[
                            b.author,
                            b.year,
                            `${b.recentRankings} ${b.recentRankings === 1 ? 'ranking' : 'rankings'}`,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <h2 className="trending-empty">No Current Trending Books</h2>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
}