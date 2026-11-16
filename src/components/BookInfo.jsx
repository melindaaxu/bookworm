export default function BookInfo({ book }) {
  const coverUrl = book.coverId
    ? `https://covers.openlibrary.org/b/id/${book.coverId}-M.jpg`
    : null;

  return (
    <section className="book-info">
      {coverUrl ? (
        <img src={coverUrl} alt={`Cover of ${book.title}`} width="180" />
      ) : (
        <div className="no-cover">No cover</div>
      )}
      <div>
        <h1>{book.title}</h1> 
        <p>
          {book.author}
          {book.year ? ` · ${book.year}` : ''}
        </p>
      </div>
    </section>
  );
}