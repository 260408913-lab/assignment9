export const VALID_GENRES = [
  "fiction",
  "non-fiction",
  "science",
  "history",
  "fantasy",
  "other",
];

export const VALID_SORTS = ["id", "title", "author", "year", "rating"];
export const VALID_ORDERS = ["asc", "desc"];

export function parsePositiveInt(raw) {
  if (typeof raw !== "string" || !/^\d+$/.test(raw.trim())) {
    return null;
  }
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

function getSingleQueryValue(query, key) {
  if (!Object.prototype.hasOwnProperty.call(query, key)) {
    return { present: false, value: undefined };
  }
  const val = query[key];
  if (Array.isArray(val)) {
    return { error: `Query parameter '${key}' cannot be repeated` };
  }
  return { present: true, value: val };
}

export function validateQueryParams(query) {
  const genreParam = getSingleQueryValue(query, "genre");
  if (genreParam.error) return { error: genreParam.error };

  const readParam = getSingleQueryValue(query, "read");
  if (readParam.error) return { error: readParam.error };

  const qParam = getSingleQueryValue(query, "q");
  if (qParam.error) return { error: qParam.error };

  const sortParam = getSingleQueryValue(query, "sort");
  if (sortParam.error) return { error: sortParam.error };

  const orderParam = getSingleQueryValue(query, "order");
  if (orderParam.error) return { error: orderParam.error };

  const limitParam = getSingleQueryValue(query, "limit");
  if (limitParam.error) return { error: limitParam.error };

  const pageParam = getSingleQueryValue(query, "page");
  if (pageParam.error) return { error: pageParam.error };

  let genre = null;
  if (genreParam.present) {
    if (!VALID_GENRES.includes(genreParam.value)) {
      return { error: `Invalid genre. Must be one of: ${VALID_GENRES.join(", ")}` };
    }
    genre = genreParam.value;
  }

  let read = null;
  if (readParam.present) {
    if (readParam.value === "true") read = true;
    else if (readParam.value === "false") read = false;
    else return { error: "Invalid read parameter. Must be 'true' or 'false'" };
  }

  const q = qParam.present ? String(qParam.value).trim().toLowerCase() : "";

  const sort = sortParam.present ? sortParam.value : "id";
  if (!VALID_SORTS.includes(sort)) {
    return { error: `Invalid sort field. Must be one of: ${VALID_SORTS.join(", ")}` };
  }

  const order = orderParam.present ? orderParam.value : "asc";
  if (!VALID_ORDERS.includes(order)) {
    return { error: "Invalid order. Must be 'asc' or 'desc'" };
  }

  let limit = 50;
  if (limitParam.present) {
    const parsedLimit = parsePositiveInt(limitParam.value);
    if (!parsedLimit || parsedLimit > 50) {
      return { error: "Invalid limit. Must be an integer between 1 and 50" };
    }
    limit = parsedLimit;
  }

  let page = 1;
  if (pageParam.present) {
    const parsedPage = parsePositiveInt(pageParam.value);
    if (!parsedPage) {
      return { error: "Invalid page. Must be a positive integer" };
    }
    page = parsedPage;
  }

  return {
    value: { genre, read, q, sort, order, limit, page },
  };
}

export function validateBookPayload(body, { partial = false, existing = null } = {}) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object" };
  }

  const currentYear = new Date().getFullYear();

  const merged = {
    title:
      Object.prototype.hasOwnProperty.call(body, "title") || !partial
        ? body.title
        : existing.title,
    author:
      Object.prototype.hasOwnProperty.call(body, "author") || !partial
        ? body.author
        : existing.author,
    year:
      Object.prototype.hasOwnProperty.call(body, "year") || !partial
        ? body.year
        : existing.year,
    genre:
      Object.prototype.hasOwnProperty.call(body, "genre") || !partial
        ? body.genre
        : existing.genre,
    read: Object.prototype.hasOwnProperty.call(body, "read")
      ? body.read
      : partial
        ? existing.read
        : false,
    rating: Object.prototype.hasOwnProperty.call(body, "rating")
      ? body.rating
      : partial
        ? existing.rating
        : null,
  };

  if (typeof merged.title !== "string") {
    return { error: "title must be a string" };
  }
  const title = merged.title.trim();
  if (title.length < 1 || title.length > 100) {
    return { error: "title must be 1 to 100 characters after trimming" };
  }

  if (typeof merged.author !== "string") {
    return { error: "author must be a string" };
  }
  const author = merged.author.trim();
  if (author.length < 1 || author.length > 100) {
    return { error: "author must be 1 to 100 characters after trimming" };
  }

  if (
    typeof merged.year !== "number" ||
    !Number.isInteger(merged.year) ||
    merged.year < 1000 ||
    merged.year > currentYear
  ) {
    return { error: `year must be an integer between 1000 and ${currentYear}` };
  }

  if (typeof merged.genre !== "string" || !VALID_GENRES.includes(merged.genre)) {
    return { error: `genre must be one of: ${VALID_GENRES.join(", ")}` };
  }

  if (typeof merged.read !== "boolean") {
    return { error: "read must be a boolean" };
  }

  if (merged.rating !== null) {
    if (
      typeof merged.rating !== "number" ||
      !Number.isInteger(merged.rating) ||
      merged.rating < 1 ||
      merged.rating > 5
    ) {
      return { error: "rating must be an integer from 1 to 5, or null" };
    }
    if (!merged.read) {
      return { error: "rating is allowed only when read is true" };
    }
  }

  return {
    value: {
      title,
      author,
      year: merged.year,
      genre: merged.genre,
      read: merged.read,
      rating: merged.rating,
    },
  };
}

export function hasDuplicateBook(books, title, author, excludeId = null) {
  const normTitle = title.trim().toLowerCase();
  const normAuthor = author.trim().toLowerCase();
  return books.some(
    (b) =>
      b.id !== excludeId &&
      b.title.trim().toLowerCase() === normTitle &&
      b.author.trim().toLowerCase() === normAuthor
  );
}