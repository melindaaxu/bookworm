import { Link, useParams } from "react-router-dom";

export default function Book() {
  const { bookId } = useParams();

  return (
    <>
      <h1>Book details</h1>
      <p>Book ID: {bookId}</p>
      <p>Book information and friends’ rankings will appear here.</p>
      <Link to={`/rank/${encodeURIComponent(bookId)}`}>Rank this book</Link>
    </>
  );
}
