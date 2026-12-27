import { useCallback, useEffect, useState } from "react";
import {
  createBook,
  deleteBook,
  fetchBooks,
  fetchStats,
  patchBook,
  replaceBook,
} from "./api/books.js";
import BookForm from "./components/BookForm.jsx";
import BookList from "./components/BookList.jsx";
import ControlsBar from "./components/ControlsBar.jsx";
import StatsPanel from "./components/StatsPanel.jsx";

export default function App() {
  const [filters, setFilters] = useState({
    q: "",
    genre: "all",
    read: "all",
    sort: "id",
    order: "asc",
  });
  const [books, setBooks] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [editingBook, setEditingBook] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const loadStats = useCallback(async (signal) => {
    const nextStats = await fetchStats(signal);
    setStats(nextStats);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        const [listData, statsData] = await Promise.all([
          fetchBooks(filters, controller.signal),
          fetchStats(controller.signal),
        ]);
        if (!active) return;
        setBooks(listData.items || []);
        setStats(statsData);
      } catch (err) {
        if (!active || err.name === "AbortError") return;
        setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [filters, reloadTick]);

  function handleFilterChange(patch) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  async function handleFormSubmit(payload, editingId) {
    setBusy(true);
    setError("");
    try {
      if (editingId) {
        await replaceBook(editingId, payload);
        setEditingBook(null);
      } else {
        await createBook(payload);
      }
      setReloadTick((t) => t + 1);
      await loadStats();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleRead(book) {
    setBusy(true);
    setError("");
    try {
      const nextRead = !book.read;
      const changes = nextRead
        ? { read: true }
        : { read: false, rating: null };
      await patchBook(book.id, changes);
      setReloadTick((t) => t + 1);
      await loadStats();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleRate(id, rating) {
    setBusy(true);
    setError("");
    try {
      await patchBook(id, { rating });
      setReloadTick((t) => t + 1);
      await loadStats();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id) {
    setBusy(true);
    setError("");
    try {
      await deleteBook(id);
      if (editingBook && editingBook.id === id) {
        setEditingBook(null);
      }
      setReloadTick((t) => t + 1);
      await loadStats();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main style={{ maxWidth: "900px", margin: "24px auto", fontFamily: "sans-serif" }}>
      <h1>Reading List</h1>

      <StatsPanel stats={stats} />

      <BookForm
        editingBook={editingBook}
        busy={busy}
        onSubmit={handleFormSubmit}
        onCancel={() => setEditingBook(null)}
      />

      <ControlsBar filters={filters} onChange={handleFilterChange} />

      {error && <p style={{ color: "#b91c1c" }}>Error: {error}</p>}
      {loading && <p>Loading books...</p>}

      {!loading && (
        <BookList
          books={books}
          busy={busy}
          onEdit={setEditingBook}
          onToggleRead={handleToggleRead}
          onRate={handleRate}
          onDelete={handleDelete}
        />
      )}
    </main>
  );
}