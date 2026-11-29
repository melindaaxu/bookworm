import { timeAgo } from '../timePassed.js';

// The newest rankings (and written reviews) of one book, from everyone
export default function RankingList({ rankings }) {
  if (rankings.length === 0) {
    return <p>No one has ranked this book yet.</p>;
  }

  return (
    <section className="ranking-list">
      <h2>Latest rankings and reviews</h2>
      <ul>
        {rankings.map((r) => (
          <li key={r.username}>
            <p>
              <strong>{r.username}</strong> ranked it #{r.position} of {r.total} ·{' '}
              {timeAgo(r.rankedAt)}
            </p>
            {r.review && <blockquote>“{r.review}”</blockquote>}
          </li>
        ))}
      </ul>
    </section>
  );
}