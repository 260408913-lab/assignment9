export default function BookList({ books, busy, onEdit, onToggleRead, onRate, onDelete }) {
  if (books.length === 0) {
    return <p>No books match your filters.</p>;
  }

  return (
    <ul style={{ listStyle: "none", padding: 0, display: "grid", gap: "10px" }}>
      {books.map((book) => (
        <li
          key={book.id}
          style={{
            border: "1px solid #cbd5e1",
            padding: "12px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <div>
            <strong>{book.title}</strong> by {book.author} ({book.year}) — {book.genre}
            <div>
              Status: {book.read ? "Read" : "Unread"} | Rating:{" "}
              {book.rating ?? "Unrated"}
            </div>
          </div>

          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            <button type="button" disabled={busy} onClick={() => onToggleRead(book)}>
              Toggle Read
            </button>

            <select
              value={book.rating ?? ""}
              disabled={busy || !book.read}
              onChange={(e) =>
                onRate(book.id, e.target.value === "" ? null : Number(e.target.value))
              }
            >
              <option value="">Rate...</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
            </select>

            <button type="button" disabled={busy} onClick={() => onEdit(book)}>
              Edit
            </button>

            <button type="button" disabled={busy} onClick={() => onDelete(book.id)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}