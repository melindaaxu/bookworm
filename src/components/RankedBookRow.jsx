import { Link } from "react-router-dom";

export default function RankedBookRow({ book, children }) {
  return (
    <li>
      <span className="library-rank">{book.position}</span>
      {book.coverId ? (
        <img
          src={`https://covers.openlibrary.org/b/id/${book.coverId}-S.jpg`}
          alt=""
        />
      ) : (
        <span className="search-thumb-empty" />
      )}
      <span className="search-text">
        <Link to={`/books/${book.id}`}>{book.title}</Link>
        <small>
          {book.author || "Unknown author"}
          {children}
        </small>
      </span>
    </li>
  );
}
