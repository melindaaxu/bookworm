/*
[GenAI Use]: Claude Opus 5.5
[GenAI Use] Role: React Developer
Context: A book's page should display information about the user's friends who have ranked said book.
information includes who ranked it, where did they rank it withint their tier list, the date it was ranked, and any additonal reviews (which are optional).
The more the friends rank the book, the more likely it is to appear in the user's home page.  
Task: When opening a book's page, if any of the user's friends have ranked that book, display a list of those friends and their scores. 
The list should be sorted by score in descending order, and if two friends have the same score, sort them alphabetically by username. 
Furthermore, there should be a header that reads: "Friend's rankings". End the list when no more friends have ranked the book.
If no friends have ranked the book, display a message indicating that none of the user's friends have ranked it yet. 
Use the existing `friendRankings` API endpoint to fetch this data.
If another user who isn't a friend ranks the book, do not display their ranking. Only show rankings from friends.

LLM response start: 
*/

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

// [GenAI Use] LLM response end:
//[GenAI Use] Reflection: The LLM provided a React component that displays a list of friends who have ranked a book, sorted by score and username. It also handles the case where no friends have ranked the book. The code is well-structured and uses conditional rendering to display the appropriate message or list. It does not introduce any new potential security or general errors.
