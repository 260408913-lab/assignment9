import { useEffect, useState } from "react";

const GENRES = ["fiction", "non-fiction", "science", "history", "fantasy", "other"];

const EMPTY_FORM = {
  title: "",
  author: "",
  year: "2020",
  genre: "fiction",
  read: false,
  rating: "",
};

export default function BookForm({ editingBook, busy, onSubmit, onCancel }) {
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    if (editingBook) {
      setForm({
        title: editingBook.title,
        author: editingBook.author,
        year: String(editingBook.year),
        genre: editingBook.genre,
        read: Boolean(editingBook.read),
        rating: editingBook.rating === null ? "" : String(editingBook.rating),
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [editingBook]);

  function handleSubmit(e) {
    e.preventDefault();
    const payload = {
      title: form.title,
      author: form.author,
      year: Number(form.year),
      genre: form.genre,
      read: form.read,
      rating: form.read && form.rating !== "" ? Number(form.rating) : null,
    };
    onSubmit(payload, editingBook ? editingBook.id : null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "8px",
        border: "1px solid #cbd5e1",
        padding: "12px",
        marginBottom: "16px",
      }}
    >
      <input
        type="text"
        value={form.title}
        onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
        placeholder="Title"
        required
      />
      <input
        type="text"
        value={form.author}
        onChange={(e) => setForm((prev) => ({ ...prev, author: e.target.value }))}
        placeholder="Author"
        required
      />
      <input
        type="number"
        value={form.year}
        onChange={(e) => setForm((prev) => ({ ...prev, year: e.target.value }))}
        placeholder="Year"
        required
      />
      <select
        value={form.genre}
        onChange={(e) => setForm((prev) => ({ ...prev, genre: e.target.value }))}
      >
        {GENRES.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>
      <label>
        <input
          type="checkbox"
          checked={form.read}
          onChange={(e) =>
            setForm((prev) => ({
              ...prev,
              read: e.target.checked,
              rating: e.target.checked ? prev.rating : "",
            }))
          }
        />{" "}
        Read
      </label>
      <select
        value={form.rating}
        disabled={!form.read}
        onChange={(e) => setForm((prev) => ({ ...prev, rating: e.target.value }))}
      >
        <option value="">No rating</option>
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="3">3</option>
        <option value="4">4</option>
        <option value="5">5</option>
      </select>

      <button type="submit" disabled={busy}>
        {busy ? "Saving..." : editingBook ? "Save Changes (PUT)" : "Add Book"}
      </button>

      {editingBook && (
        <button type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      )}
    </form>
  );
}