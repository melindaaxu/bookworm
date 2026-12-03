import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { searchBooks } from "../api/openLibrary.js";

// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: "Role: React developer. Context: my app allows users to search for books using Open Library and rank them. The current search implementation requires fully typing in a book name, then pressing search and awaiting results. Task: in src/components/BookSearch.jsx, in addition to being able to search this way, add a dropdown that appears and fills automatically with results as the user is typing. Require at least 3 characters so the query does not try to fill when only a few letters have been typed, and wait 300 ms after typing stops so it does not search after every keystroke. Show 8 books in the dropdown at a time. Criteria: picking a book from the dropdown should open that book, and the search should be usable from both the home page and the review page. Write the code and keep it minimal."
// [GenAI Use] LLM Response Start
const MIN_CHARS = 3; // only try to find results after a minimum number of characters are typed
const DELAY_MS = 300; // wait for a pause in typing before searching
const LIMIT = 8; // how many matches the dropdown shows

// [GenAI Use] Model: Claude Opus 5.5
// [GenAI Use] Prompt: Role: React developer. Context: BookSearch.jsx already searches
// Open Library as the user types. Task: add genre, page-count, and publication-date filters (issue #16, B2) that
// narrow the results and re-run the search when changed. Criteria: keep a clear "no results" message when a
// search plus filters has no matches, and keep the code minimal.
// [GenAI Use] LLM Response Start (filter options)
const GENRES = [
  "Fantasy", "Science fiction", "Romance", "Mystery", "Thriller", "Horror",
  "Historical fiction", "Biography", "Poetry", "Young adult fiction", "Children's fiction", "Nonfiction",
];
const LENGTHS = [
  ["", "Any length"],
  ["number_of_pages_median:[0 TO 199]", "Under 200 pages"],
  ["number_of_pages_median:[200 TO 400]", "200–400 pages"],
  ["number_of_pages_median:[401 TO *]", "Over 400 pages"],
];
const DATES = [
  ["", "Any year"],
  ["first_publish_year:[* TO 1949]", "Before 1950"],
  ["first_publish_year:[1950 TO 1999]", "1950–1999"],
  ["first_publish_year:[2000 TO 2009]", "2000–2009"],
  ["first_publish_year:[2010 TO *]", "2010 or later"],
];
// [GenAI Use] LLM Response End (filter options)


// Search-as-you-type box with a dropdown of matching books.
// onSelect: if given, picking a result calls onSelect(book); otherwise it opens the book page.
// defaultQuery: text to pre-fill the box with (doesn't trigger a search by itself).
// showFilters: whether to show the genre/length/year dropdowns (default true).
export default function BookSearch({ onSelect, defaultQuery = "", showFilters = true }) {
  const navigate = useNavigate();
  const id = useId();
  const listId = `${id}-list`;

  const [query, setQuery] = useState(defaultQuery);
  const [typed, setTyped] = useState(false); // only search once the user has typed
  const [results, setResults] = useState([]);
  const [status, setStatus] = useState("idle"); // idle | loading | done | error
  const [error, setError] = useState("");
  const [saveError, setSaveError] = useState(""); // problem saving the picked book  // <-- FIX 1: new state
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1); // highlighted result for keyboard use
  // [GenAI Use] Model: Claude Opus 5.5 (same filter prompt as the filter options above)
  // [GenAI Use] LLM Response Start (filter state)
  const [genre, setGenre] = useState("");
  const [length, setLength] = useState("");
  const [published, setPublished] = useState("");
  const inputRef = useRef(null);
  // Only rebuilt when a filter changes, which re-runs the search below
  const filters = useMemo(
    () => [genre && `subject:"${genre.toLowerCase()}"`, length, published].filter(Boolean),
    [genre, length, published]
  );
  // [GenAI Use] LLM Response End (filter state)

  const q = query.trim();

  useEffect(() => {
    if (!typed || q.length < MIN_CHARS) return;
    // Each keystroke cancels the previous timer and request, so only the latest query runs
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setStatus("loading");
      try {
        setResults(await searchBooks(q, controller.signal, LIMIT, filters));
        setActive(-1);
        setStatus("done");
      } catch (err) {
        if (err.name === "AbortError") return;
        setResults([]);
        setError(err.message);
        setStatus("error");
      }
    }, DELAY_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q, typed, filters]); // filters: re-search when a filter changes (B2)


  /*
  [GenAI Use]: Claude Opus 5.5 --> Role: Frontend React developer
  Context: src/components/BookSearch.jsx searches Open Library and lets the user pick a result. The book page (/books/:id)
  is keyed by our own database id, not the Open Library key, so clicking a result was opening the wrong page.
  Prompt: When the user picks a search result, save the book to our database through POST /api/books first,
  then navigate to /books/<saved id>. If the save fails, show the error in the search box instead.

  LLM response start:
  */
  const choose = async (book) => {
    setSaveError(""); // <-- FIX 2: clear any old error
    setOpen(false);
    setQuery(book.title);
    setTyped(false);
    if (onSelect) {
      onSelect(book);
      return;
    }
    // The book page is keyed by our own database id, so save the book first
    try {
      const { id: savedId } = await api("/books", {
        method: "POST",
        body: {
          olKey: book.id,
          title: book.title,
          author: book.authors.join(", "),
          year: Number.isInteger(book.year) ? book.year : null,
          coverId: Number.isInteger(book.coverId) ? book.coverId : null,
        },
      });
      navigate(`/books/${savedId}`);
    } catch (err) {
      setSaveError(err.message); // <-- FIX 3: replaces the old setError/setStatus/setOpen lines
    }
  };
  //[GenAI Use] LLM response end:
  //Reflection: The LLM's version made choose async and sent the fields the books route expects. I had to add the Number.isInteger
  //checks myself since Open Library sometimes leaves year/cover out. It does not introduce any new security or general errors.

  //arrow controls for searching
  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (open && results.length) choose(results[active >= 0 ? active : 0]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const showDropdown = open && typed && q.length >= MIN_CHARS && status !== "idle";

  return (
    <section className="book-search" aria-label="Book search">
      <label htmlFor={`${id}-input`}>Search for a book</label>
      <div className="combo">
        <input
          id={`${id}-input`}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={listId}
          aria-activedescendant={showDropdown && active >= 0 ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          value={query}
          placeholder="Title, author, or ISBN"
          onChange={(e) => {
            setQuery(e.target.value);
            setTyped(true);
            setOpen(true);
            setSaveError(""); // <-- FIX 4: clear the error when typing again
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={handleKeyDown}
          ref={inputRef}
        />

        {saveError && (
          <div className="search-dropdown">
            <p className="search-status" role="alert">{saveError}</p>
          </div>
        )}

        {showDropdown && (
          <div className="search-dropdown">
            {status === "loading" && <p className="search-status">Searching...</p>}
            {status === "error" && <p className="search-status">{error}</p>}
            {status === "done" && results.length === 0 && (
              <p className="search-status">
                {filters.length ? "No books match this search with these filters." : "No books found."}
              </p>
            )}
            {results.length > 0 && (
              <ul id={listId} role="listbox">
                {results.map((book, i) => (
                  <li
                    key={book.id}
                    id={`${id}-opt-${i}`}
                    role="option"
                    aria-selected={i === active}
                    className={i === active ? "active" : ""}
                    // mousedown would blur the input and close the list before the click lands
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => choose(book)}
                    onMouseEnter={() => setActive(i)}
                  >
                    {book.coverUrl ? (
                      <img src={book.coverUrl} alt="" />
                    ) : (
                      <span className="search-thumb-empty" />
                    )}
                    <span className="search-text">
                      <strong>{book.title}</strong>
                      <small>
                        {book.authors.length ? book.authors.join(", ") : "Unknown author"}
                        {book.year ? ` · ${book.year}` : ""}
                        {book.pages ? ` · ${book.pages} pages` : ""}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {/* [GenAI Use] LLM Response End */}
        {/* [GenAI Use] Reflection: After testing the book search implementation , the code appears to fufill the requirements  I am looking for, changed variable names to better fit style of the project*/}
      </div>

      {/* [GenAI Use] Model: Claude Opus 5.5 (same filter prompt as the filter options above) */}
      {/* [GenAI Use] LLM Response Start (filter dropdowns + showFilters) */}
      {showFilters && (
      <div className="search-filters">
        <select aria-label="Genre" value={genre} onChange={(e) => { setGenre(e.target.value); inputRef.current.focus(); }}>
          <option value="">Any genre</option>
          {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>
        <select aria-label="Length" value={length} onChange={(e) => { setLength(e.target.value); inputRef.current.focus(); }}>
          {LENGTHS.map(([value, label]) => <option key={label} value={value}>{label}</option>)}
        </select>
        <select aria-label="Published" value={published} onChange={(e) => { setPublished(e.target.value); inputRef.current.focus(); }}>
          {DATES.map(([value, label]) => <option key={label} value={value}>{label}</option>)}
        </select>
      </div>
      )}
      {/* [GenAI Use] LLM Response End (filter dropdowns + showFilters) */}
      {/* [GenAI Use] Reflection: After testing, the filters narrowed results as expected and changing one re-ran the
          search. Testing the New post page showed the filters also appeared after a book was already picked, because
          Review.jsx reuses this component. The follow-up added the showFilters prop so each page decides whether to
          show them. */}
    </section>
  );
}