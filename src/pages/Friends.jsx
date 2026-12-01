import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function Friends() {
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

  // const handleSearch = async (e) => {
  //   e.preventDefault();
  //   const q = query.trim();
  //   if (!q) return;

  //   try {
  //     setResults(await api(`/profiles?q=${encodeURIComponent(q)}`));
  //     setError("");
  //   } catch (err) {
  //     setError(err.message);
  //   }
  // };

  // Search as you type, only once typing pauses for 300ms
  useEffect(()=> {
    const q = query.trim();
    if (!q) return; // empty box: nothing to serach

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

  return (
    <>
      <h1>Friends</h1>
      <p>Find readers to follow and explore your friends’ books.</p>

      {error && <p className="error-text">{error}</p>}

      <h2>Find readers</h2>
      <div className="reader-search" role="search">
        <input
          type="search"
          placeholder="Search by username"
          aria-label="Search readers by username"
          autoCapitalize="none"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {/* <button type="submit" className="button-link">Search </button> */}
      </div>

      {visibleResults && visibleResults.length === 0 && <p>No readers found.</p>}
      {visibleResults && visibleResults.length > 0 && <ReaderList readers={visibleResults} />}

      <h2>Following</h2>
      {!error && !following && <p>Loading...</p>}
      {following && following.length === 0 && (
        <p>You aren't following anyone yet. Search above to find readers.</p>
      )}
      {following && following.length > 0 && <ReaderList readers={following} />}

    </>
  );
}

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
            {reader.bio && <small>{reader.bio}</small>}
          </span>
        </li>
      ))}
    </ul>
  );
}