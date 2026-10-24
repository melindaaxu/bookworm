import { Link, useParams } from "react-router-dom";

export default function Rank() {
  const { bookId } = useParams();

  return (
    <>
      <h1>Rank a book</h1>
      <p>Book ID: {bookId}</p>
      <p>Compare this book head-to-head with your other reads to find its place.</p>
      <Link to={`/books/${encodeURIComponent(bookId)}`}>Back to book details</Link>
    </>
  );
}
