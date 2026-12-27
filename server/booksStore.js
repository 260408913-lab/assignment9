const INITIAL_BOOKS = [
  { id: 1, title: "Clean Code", author: "Robert C. Martin", year: 2008, genre: "science", read: true, rating: 5 },
  { id: 2, title: "Dune", author: "Frank Herbert", year: 1965, genre: "fiction", read: true, rating: 5 },
  { id: 3, title: "The Hobbit", author: "J.R.R. Tolkien", year: 1937, genre: "fantasy", read: true, rating: 4 },
  { id: 4, title: "Sapiens", author: "Yuval Noah Harari", year: 2011, genre: "history", read: false, rating: null },
  { id: 5, title: "Atomic Habits", author: "James Clear", year: 2018, genre: "non-fiction", read: true, rating: 4 },
  { id: 6, title: "Piranesi", author: "Susanna Clarke", year: 2020, genre: "fantasy", read: false, rating: null },
];

let books = INITIAL_BOOKS.map((b) => ({ ...b }));
let nextId = INITIAL_BOOKS.length + 1;

function delay(ms = 20) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function cloneBook(book) {
  return { ...book };
}

export async function listBooks(options) {
  await delay();

  let result = books.map(cloneBook);

  if (options.genre) {
    result = result.filter((b) => b.genre === options.genre);
  }
  if (options.read !== null) {
    result = result.filter((b) => b.read === options.read);
  }
  if (options.q) {
    result = result.filter(
      (b) =>
        b.title.toLowerCase().includes(options.q) ||
        b.author.toLowerCase().includes(options.q)
    );
  }

  const direction = options.order === "desc" ? -1 : 1;
  const sorted = [...result].sort((a, b) => {
    if (options.sort === "rating") {
      if (a.rating === null && b.rating === null) return (a.id - b.id) * direction;
      if (a.rating === null) return 1;
      if (b.rating === null) return -1;
      const diff = a.rating - b.rating;
      return diff !== 0 ? diff * direction : (a.id - b.id) * direction;
    }
    if (options.sort === "year" || options.sort === "id") {
      const diff = a[options.sort] - b[options.sort];
      return diff !== 0 ? diff * direction : (a.id - b.id) * direction;
    }
    const cmp = String(a[options.sort]).localeCompare(String(b[options.sort]));
    return cmp !== 0 ? cmp * direction : (a.id - b.id) * direction;
  });

  const total = sorted.length;
  const start = (options.page - 1) * options.limit;
  const items = sorted.slice(start, start + options.limit);

  return {
    items,
    page: options.page,
    limit: options.limit,
    total,
  };
}

export async function getBookById(id) {
  await delay();
  const found = books.find((b) => b.id === id);
  return found ? cloneBook(found) : null;
}

export async function createBook(data) {
  await delay();
  const created = {
    id: nextId,
    title: data.title,
    author: data.author,
    year: data.year,
    genre: data.genre,
    read: data.read,
    rating: data.rating,
  };
  nextId += 1;
  books = [...books, created];
  return cloneBook(created);
}

export async function replaceBook(id, data) {
  await delay();
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const updated = {
    id,
    title: data.title,
    author: data.author,
    year: data.year,
    genre: data.genre,
    read: data.read,
    rating: data.rating,
  };
  books = books.map((b, i) => (i === idx ? updated : b));
  return cloneBook(updated);
}

export async function patchBook(id, data) {
  await delay();
  const idx = books.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  const updated = {
    ...books[idx],
    ...data,
    id,
  };
  books = books.map((b, i) => (i === idx ? updated : b));
  return cloneBook(updated);
}

export async function deleteBook(id) {
  await delay();
  const exists = books.some((b) => b.id === id);
  if (!exists) return false;
  books = books.filter((b) => b.id !== id);
  return true;
}

export async function getRawBooks() {
  await delay();
  return books.map(cloneBook);
}

export async function getStats() {
  await delay();
  const total = books.length;
  const read = books.filter((b) => b.read).length;
  const unread = total - read;

  const rated = books.filter((b) => typeof b.rating === "number");
  const averageRating =
    rated.length === 0
      ? null
      : Number(
          (rated.reduce((sum, b) => sum + b.rating, 0) / rated.length).toFixed(2)
        );

  const byGenre = {};
  for (const b of books) {
    byGenre[b.genre] = (byGenre[b.genre] || 0) + 1;
  }

  return { total, read, unread, averageRating, byGenre };
}