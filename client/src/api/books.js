const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request(path, options = {}) {
  const { body, signal, method = "GET" } = options;
  const headers = {};
  const init = { method, signal, headers };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
    init.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${path}`, init);

  if (response.status === 204) {
    return null;
  }

  let payload = null;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    payload = await response.json();
  }

  if (!response.ok) {
    const message =
      payload && typeof payload.error === "string"
        ? payload.error
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

export function fetchBooks(params, signal) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params || {})) {
    if (value !== "" && value !== "all" && value !== null && value !== undefined) {
      search.set(key, String(value));
    }
  }
  const queryString = search.toString();
  return request(`/api/books${queryString ? `?${queryString}` : ""}`, { signal });
}

export function fetchStats(signal) {
  return request("/api/stats", { signal });
}

export function createBook(book) {
  return request("/api/books", { method: "POST", body: book });
}

export function replaceBook(id, book) {
  return request(`/api/books/${id}`, { method: "PUT", body: book });
}

export function patchBook(id, changes) {
  return request(`/api/books/${id}`, { method: "PATCH", body: changes });
}

export function deleteBook(id) {
  return request(`/api/books/${id}`, { method: "DELETE" });
}