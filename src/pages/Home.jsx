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
            {
            //[GenAI Use]: Claude Opus 5.5 --> role: React developer
            //Context: A home page directs a user towards the most recent activity on the site.
            //This includes a friend's most recent ranking, a book the user just ranked, a book recommended for the user, and a list of trending books. 
            //Task: In the Home page, create a feed card that shows the top 10 trending books, which are the books ranked by the most people in the past 7 days. 
            //Make sure that the user can see the lastest rankings and reviews by said book
            //The list should be sorted by the number of recent rankings in descending order, and if two books have the same number of recent rankings, sort them by the most recently ranked book. 
            //If there are no trending books, display a message indicating that there are no current trending books --> say "No Current Trending Books". 
            //Use the existing `trending` API endpoint to fetch this data.
            //LLM response start:
            }
            {/* 1. The book you just ranked */}
            {justRanked ? (
              <FeedCard
                label="You just ranked"
                book={justRanked}
                note={`You ranked it at #${justRanked.position} of ${justRanked.total} · ${timeAgo(justRanked.rankedAt)}`}
              />
            ) : (
              <EmptyCard label="You just ranked">
                You haven’t ranked a book yet. Search above to add your first.
              </EmptyCard>
            )}
<<<<<<< HEAD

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
=======
          
            {/* 2. The newest ranking from a friend */}
            {friendPost ? (
              <FeedCard
                label="Latest from your friends"
                book={friendPost}
                note={`${friendPost.username} ranked it #${friendPost.position} of ${friendPost.total} · ${timeAgo(friendPost.rankedAt)}`}
              />
>>>>>>> da5db896eed21481074b8b1aaaf75611c7a5616c
            ) : (
              <EmptyCard label="Latest from your friends">
                Nothing yet. When your friends rank books, the newest ones show up here.
              </EmptyCard>
            )}

            {
              //[GenAI Use] LLM response end:
              //[GenAI Use] Reflection: The LLM provided a feed card for the Home page that displays the user's most recent ranking, the newest ranking from a friend, and a recommended book. 
              //It also includes conditional rendering to handle cases where there are no rankings or recommendations.
            }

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

            {
            /*
            [GenAI Use]: Claude Opus 5.5
            //Prompt: In the Home page, create a feed card that shows the top 10 trending books, which are the books ranked by the most people in the past 7 days. 
            //Make sure that the user can see the lastest rankings and reviews by said book
            //The list should be sorted by the number of recent rankings in descending order, and if two books have the same number of recent rankings, sort them by the most recently ranked book. 
            //If there are no trending books, display a message indicating that there are no current trending books --> say "No Current Trending Books". 
            //Use the existing `trending` API endpoint to fetch this data.
            //LLM response start:
            */
            }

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
            {
              //[GenAI] LLM response end:
              //Reflection: The LLM provided a section for the Home page that displays the top 10 trending books based on the number of recent rankings in the past 7 days. 
              //Furthermore, it checks for if there are trending books, and includes a message for when there are no trending books. 
              //The code is well-structured and uses conditional rendering to display the appropriate content, and does not introduce any new potential security or general errors.
            }
          </>
        )}
      </div>
    </div>
  );
}