import express from "express";
import cors from "cors";
import {
  createBook,
  deleteBook,
  getBookById,
  getRawBooks,
  getStats,
  listBooks,
  patchBook,
  replaceBook,
} from "./booksStore.js";
import {
  hasDuplicateBook,
  parsePositiveInt,
  validateBookPayload,
  validateQueryParams,
} from "./validate.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: CLIENT_ORIGIN,
  })
);

app.use(express.json());

app.get("/api/books", async (req, res, next) => {
  try {
    const parsed = validateQueryParams(req.query);
    if (parsed.error) {
      return res.status(400).json({ error: parsed.error });
    }
    const data = await listBooks(parsed.value);
    return res.status(200).json(data);
  } catch (err) {
    return next(err);
  }
});

app.get("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Book id must be a positive integer" });
    }
    const book = await getBookById(id);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    return res.status(200).json(book);
  } catch (err) {
    return next(err);
  }
});

app.post("/api/books", async (req, res, next) => {
  try {
    const validated = validateBookPayload(req.body, { partial: false });
    if (validated.error) {
      return res.status(400).json({ error: validated.error });
    }
    const existingBooks = await getRawBooks();
    if (hasDuplicateBook(existingBooks, validated.value.title, validated.value.author)) {
      return res.status(409).json({ error: "A book with this title and author already exists" });
    }
    const created = await createBook(validated.value);
    return res
      .status(201)
      .location(`/api/books/${created.id}`)
      .json(created);
  } catch (err) {
    return next(err);
  }
});

app.put("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Book id must be a positive integer" });
    }
    const current = await getBookById(id);
    if (!current) {
      return res.status(404).json({ error: "Book not found" });
    }
    const validated = validateBookPayload(req.body, { partial: false });
    if (validated.error) {
      return res.status(400).json({ error: validated.error });
    }
    const existingBooks = await getRawBooks();
    if (hasDuplicateBook(existingBooks, validated.value.title, validated.value.author, id)) {
      return res.status(409).json({ error: "A book with this title and author already exists" });
    }
    const updated = await replaceBook(id, validated.value);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

app.patch("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Book id must be a positive integer" });
    }
    const current = await getBookById(id);
    if (!current) {
      return res.status(404).json({ error: "Book not found" });
    }
    const validated = validateBookPayload(req.body, {
      partial: true,
      existing: current,
    });
    if (validated.error) {
      return res.status(400).json({ error: validated.error });
    }
    const existingBooks = await getRawBooks();
    if (hasDuplicateBook(existingBooks, validated.value.title, validated.value.author, id)) {
      return res.status(409).json({ error: "A book with this title and author already exists" });
    }
    const updated = await patchBook(id, validated.value);
    return res.status(200).json(updated);
  } catch (err) {
    return next(err);
  }
});

app.delete("/api/books/:id", async (req, res, next) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ error: "Book id must be a positive integer" });
    }
    const deleted = await deleteBook(id);
    if (!deleted) {
      return res.status(404).json({ error: "Book not found" });
    }
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

app.get("/api/stats", async (_req, res, next) => {
  try {
    const stats = await getStats();
    return res.status(200).json(stats);
  } catch (err) {
    return next(err);
  }
});

app.get("/api/crash", async () => {
  throw new Error("Simulated async crash");
});

app.use("/api", (_req, res) => {
  return res.status(404).json({ error: "Not found" });
});

app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ error: "Malformed JSON in request body" });
  }
  console.error(err);
  return res.status(500).json({ error: "Something went wrong" });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT} (CORS: ${CLIENT_ORIGIN})`);
});