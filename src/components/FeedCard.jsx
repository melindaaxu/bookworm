import { Link } from 'react-router-dom';

export default function FeedCard({ label, book, note }) {
  const coverUrl = book.coverId
    ? `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`
    : null;

  return (
    <article className="feed-card">
      <p className="feed-card-label">{label}</p>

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
    </article>
  );
}