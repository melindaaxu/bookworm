import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Friends() {
  /* [GenAI Use] Model: Claude Opus 5.5 (same search/follow prompt as in server/models/User.js) 
LLM Response Start (search + following state) */
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null); 
  const [following, setFollowing] = useState(null);
  const [error, setError] = useState("");

  // Load who I follow each time the page opens
  useEffect(() => {
    let ignore = false; // skip results that arrive after we leave the page
    
    api("/me/following")
      .then((data) => {
        if (!ignore) setFollowing(data);
      })
      .catch((err) => {
        if (!ignore) setError(err.message);
      });

    return () => {
      ignore = true;
    };
  }, []);
  // [GenAI Use] LLM Response End (search + following state)

  /* [GenAI Use] Model: Claude Opus 5.5
  Prompt: Role: React developer. Context: The Friends page only searches readers
  when the Search button is pressed. Task: search readers as the user types.
  Criteria: wait for a pause in typing before sending a request, ignore responses
  that arrive after the query changed, hide old results when the box is cleared.
  [GenAI Use] LLM Response Start (search as you type) */
  // Search as you type, only once typing pauses for 300ms
  useEffect(()=> {
    const q = query.trim();
    if (!q) return; // empty box: nothing to search

    let ignore = false;
    const timer = setTimeout(() => {
      api(`/profiles?q=${encodeURIComponent(q)}`)
        .then((data) => {
          if (!ignore) {
            setResults(data);
            setError("");
          }
        })
        .catch((err) => {
          if (!ignore) setError(err.message);
        });
    }, 300);

    return () => {
      ignore = true;
      clearTimeout(timer);
    };
  }, [query]);

    // Hide old results when the box is empty
    const visibleResults = query.trim() ? results : null;
    // [GenAI Use] LLM Response End (search as you type)

  return (
    <>
      <h1>Friends</h1>
      <p>Find readers to follow and explore your friends’ books.</p>

      {/* [GenAI Use] Model: Claude Opus 5.5 (same search/follow prompt as in server/models/User.js) */}
      {/* [GenAI Use] LLM Response Start (error + heading) */}
      {error && <p className="error-text">{error}</p>}

      <h2>Find readers</h2>
      {/* [GenAI Use] LLM Response End (error + heading) */}

      {/* [GenAI Use] Model: Claude Opus 5.5 (same search-as-you-type prompt as above) */}
      {/* [GenAI Use] LLM Response Start (search box + live results) */}
      <div className="reader-search" role="search">
        <input
          type="search"
          placeholder="Search by username"
          aria-label="Search readers by username"
          autoCapitalize="none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {visibleResults && visibleResults.length === 0 && <p>No readers found.</p>}
      {visibleResults && visibleResults.length > 0 && <ReaderList readers={visibleResults} />}
      {/* [GenAI Use] LLM Response End (search box + live results) */}
      {/* [GenAI Use] Reflection: Had to reprompt for search as you type because the LLM's original version didn't include it */}

      {/* [GenAI Use] Model: Claude Opus 5.5 (same search/follow prompt as in server/models/User.js) */}
      {/* [GenAI Use] LLM Response Start (following list) */}
      <h2>Following</h2>
      {!error && !following && <p>Loading...</p>}
      {following && following.length === 0 && (
        <p>You aren't following anyone yet. Search above to find readers.</p>
      )}
      {following && following.length > 0 && <ReaderList readers={following} />}
      {/* [GenAI Use] LLM Response End (following list) */}
    </>
  );
}

// [GenAI Use] Model: Claude Opus 5.5 (same search/follow prompt as in server/models/User.js)
// [GenAI Use] LLM Response Start (ReaderList)
// One list style for both search results and the following
function ReaderList({ readers }) {
  return (
    <ul className="library-list">
      {readers.map((reader) =>(
        <li key={reader.username}>
          <span className="search-text">
            <Link to={`/users/${encodeURIComponent(reader.username)}`}>
            {reader.username}
            </Link>
          </span>
        </li>
      ))}
    </ul>
  );
}
// [GenAI Use] LLM Response End (ReaderList)