const GENRES = ["all", "fiction", "non-fiction", "science", "history", "fantasy", "other"];

export default function ControlsBar({ filters, onChange }) {
  return (
    <section style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
      <input
        type="search"
        value={filters.q}
        onChange={(e) => onChange({ q: e.target.value })}
        placeholder="Search title or author..."
      />

      <select
        value={filters.genre}
        onChange={(e) => onChange({ genre: e.target.value })}
      >
        {GENRES.map((g) => (
          <option key={g} value={g}>
            {g === "all" ? "All genres" : g}
          </option>
        ))}
      </select>

      <select
        value={filters.read}
        onChange={(e) => onChange({ read: e.target.value })}
      >
        <option value="all">All read states</option>
        <option value="true">Read</option>
        <option value="false">Unread</option>
      </select>

      <select
        value={filters.sort}
        onChange={(e) => onChange({ sort: e.target.value })}
      >
        <option value="id">Sort: ID</option>
        <option value="title">Sort: Title</option>
        <option value="author">Sort: Author</option>
        <option value="year">Sort: Year</option>
        <option value="rating">Sort: Rating</option>
      </select>

      <select
        value={filters.order}
        onChange={(e) => onChange({ order: e.target.value })}
      >
        <option value="asc">Ascending</option>
        <option value="desc">Descending</option>
      </select>
    </section>
  );
}