import { Link } from 'react-router-dom';

export function FeedEntry({ label, book, note }) {
  const coverUrl = book.coverId
    ? `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`
    : null;

  return (
    <div className="feed-card-body">
      {coverUrl ? (
        <img className="feed-card-cover" src={coverUrl} alt={`Cover of ${book.title}`} />
      ) : (
        <div className="feed-card-cover feed-card-cover--empty">No cover</div>
      )}

      <div>
        <h2>
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h2>
        <p className="feed-card-meta">
          {[book.author, book.year].filter(Boolean).join(' · ')}
        </p>
        {note && <p className="feed-card-note">{note}</p>}
        <Link className="feed-card-link" to={`/books/${book.id}`}>
          View book
        </Link>
      </div>
    </div>
  );
}

export default function FeedCard({ label, book, note }) {
  return (
    <article className="feed-card">
      <p className="feed-card-label">{label}</p>
      <FeedEntry book={book} note={note} />
    </article>
  );
}