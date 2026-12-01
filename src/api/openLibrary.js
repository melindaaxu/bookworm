const SEARCH_URL = "https://openlibrary.org/search.json";

export async function searchBooks(query, signal, limit = 20, filters = []) {
  const params = new URLSearchParams({
    q: [query, ...filters].join(" "),
    limit: String(limit),
    fields: "key,title,author_name,first_publish_year,cover_i,number_of_pages_median",
  });
  const res = await fetch(`${SEARCH_URL}?${params}`, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const data = await res.json();

  return data.docs.map((doc) => ({
    // "/works/OL45804W" -> "OL45804W"
    id: doc.key.replace("/works/", ""),
    title: doc.title,
    authors: doc.author_name ?? [],
    year: doc.first_publish_year,
    pages: doc.number_of_pages_median ?? null,
    coverId: doc.cover_i ?? null,
    coverUrl: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : null,
  }));
}