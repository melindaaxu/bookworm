const SEARCH_URL = "https://openlibrary.org/search.json";

export async function searchBooks(query, signal, limit = 20) {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    fields: "key,title,author_name,first_publish_year,cover_i",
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
    coverId: doc.cover_i ?? null,
    coverUrl: doc.cover_i
      ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg`
      : null,
  }));
}

const BASE_URL = "https://openlibrary.org";

// Full details for one book page, looked up by its work ID (e.g. "OL45804W")
export async function getBook(id, signal) {
  let path = `/works/${encodeURIComponent(id)}`;
  let work;
  // Merged duplicates come back as { type: redirect, location: "/works/..." }; follow a few hops
  for (let hops = 0; hops < 3; hops++) {
    const res = await fetch(`${BASE_URL}${path}.json`, { signal });
    if (!res.ok) {
      throw new Error(res.status === 404 ? "Book not found." : `Could not load book (${res.status})`);
    }
    work = await res.json();
    if (work.type?.key !== "/type/redirect") break;
    path = work.location;
  }
  if (!work.title) throw new Error("Book not found.");

  // The work only lists author IDs, so look up each name; skip any that fail
  const authors = await Promise.all(
    (work.authors ?? []).map(async ({ author }) => {
      try {
        const r = await fetch(`${BASE_URL}${author.key}.json`, { signal });
        return r.ok ? (await r.json()).name : null;
      } catch (err) {
        if (err.name === "AbortError") throw err;
        return null;
      }
    })
  );

  // Description is sometimes a plain string, sometimes { value: "..." }
  const description = cleanDescription(
    typeof work.description === "string" ? work.description : work.description?.value ?? ""
  );

  // Some entries list -1 as a placeholder cover ID
  const coverId = (work.covers ?? []).find((c) => c > 0);

  return {
    id,
    title: work.title,
    authors: authors.filter(Boolean),
    description,
    coverId: coverId ?? null,
    coverUrl: coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : null,
  };
}

// Turn Open Library's markdown-ish descriptions into plain text
function cleanDescription(text) {
  return text
    .split(/\r?\n-{3,}/)[0] // drop "----------" sections (lists of related editions)
    .replace(/\(\[source\]\[\d+\]\)/gi, "") // "([source][1])"
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // [text](url) -> text
    .replace(/\[([^\]]+)\]\[\d+\]/g, "$1") // [text][1] -> text
    .replace(/^\s*\[\d+\]:.*$/gm, "") // "[1]: https://..." footnotes
    .replace(/\\([[\]*_])/g, "$1") // unescape \[ \] \* \_
    .replace(/\r/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
