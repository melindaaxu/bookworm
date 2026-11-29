// "Friends’ rankings": the people you follow who have ranked this book, highest rating first.
// rankings: [{ username, score }]. The server already sorts them and leaves out
// anyone you don't follow.
export default function FriendRankings({ rankings }) {
  return (
    <section className="friend-rankings">
      <h2>Friends’ rankings</h2>

      {rankings.length === 0 ? (
        <p>None of your friends have ranked this book yet.</p>
      ) : (
        <ul>
          {rankings.map((r) => (
            <li key={r.username}>
              <strong>{r.username}</strong>
              {typeof r.score === 'number' && (
                <span className="friend-rating">{r.score.toFixed(1)}/10</span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}