import { fetchBooks, createBook, removeBook, setFavorite } from "./api.js";
import {
  FILTERS,
  SORTS,
  applyFilterAndSort,
  renderBooks,
  setStatus,
  labelFilter,
  labelSort
} from "./ui.js";

// DOM
const statusEl = document.getElementById("status");

const addForm = document.getElementById("addForm");
const titleInput = document.getElementById("titleInput");
const authorInput = document.getElementById("authorInput");
const favoriteInput = document.getElementById("favoriteInput");
const addBtn = document.getElementById("addBtn");

const listEl = document.getElementById("bookList");
const emptyEl = document.getElementById("emptyState");

const metaCountEl = document.getElementById("metaCount");
const metaFilterEl = document.getElementById("metaFilter");
const metaSortEl = document.getElementById("metaSort");

const reloadBtn = document.getElementById("reloadBtn");

// State
let allBooks = [];
let currentFilter = FILTERS.ALL;
let currentSort = SORTS.CREATED_DESC;

function setMeta() {
  metaFilterEl.textContent = labelFilter(currentFilter);
  metaSortEl.textContent = labelSort(currentSort);
}

function render() {
  const view = applyFilterAndSort(allBooks, currentFilter, currentSort);
  renderBooks({ listEl, emptyEl, metaCountEl, books: view });
  setMeta();
}

async function loadBooks() {
  try {
    setStatus(statusEl, "Loading books...");
    allBooks = await fetchBooks();
    render();
    setStatus(statusEl, "Ready.");
  } catch (err) {
    console.error(err);
    setStatus(statusEl, err?.message || "Could not load books.", "error");
  }
}

function setBusy(isBusy) {
  addBtn.disabled = isBusy;
  reloadBtn.disabled = isBusy;
  listEl.querySelectorAll("button").forEach((b) => (b.disabled = isBusy));
}

function findBookById(id) {
  return allBooks.find((b) => b.id === id);
}

// Add
addForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const title = titleInput.value.trim();
  const author = authorInput.value.trim();
  const favorite = favoriteInput.checked;

  if (!title || !author) {
    setStatus(statusEl, "Please fill in both title and author.", "error");
    return;
  }

  try {
    setBusy(true);
    setStatus(statusEl, "Adding book...");
    await createBook({ title, author, favorite });

    titleInput.value = "";
    authorInput.value = "";
    favoriteInput.checked = false;

    await loadBooks();
    setStatus(statusEl, "Book added.", "success");
  } catch (err) {
    console.error(err);
    setStatus(statusEl, err?.message || "Could not add book.", "error");
  } finally {
    setBusy(false);
  }
});

// Reload
reloadBtn.addEventListener("click", loadBooks);

// List actions
listEl.addEventListener("click", async (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const li = btn.closest(".item");
  const id = li?.dataset?.id;
  if (!id) return;

  const action = btn.dataset.action;
  const book = findBookById(id);
  if (!book) return;

  try {
    setBusy(true);

    if (action === "deleteBook") {
      const ok = confirm(`Delete "${book.title}"?`);
      if (!ok) return;

      setStatus(statusEl, "Deleting book...");
      await removeBook(id);
      await loadBooks();
      setStatus(statusEl, "Book deleted.", "success");
      return;
    }

    if (action === "toggleFavorite") {
      setStatus(statusEl, "Updating favorite...");
      await setFavorite(id, !book.favorite);
      await loadBooks();
      setStatus(statusEl, "Favorite updated.", "success");
      return;
    }
  } catch (err) {
    console.error(err);
    setStatus(statusEl, err?.message || "Something went wrong.", "error");
  } finally {
    setBusy(false);
  }
});

// Filter/sort buttons
document.addEventListener("click", (e) => {
  const filterBtn = e.target.closest("[data-filter]");
  const sortBtn = e.target.closest("[data-sort]");

  if (filterBtn) {
    currentFilter = filterBtn.dataset.filter === "favorites" ? FILTERS.FAVORITES : FILTERS.ALL;
    render();
  }

  if (sortBtn) {
    const key = sortBtn.dataset.sort;
    currentSort = key in SORTS ? SORTS[key] : key;
    render();
  }
});

// Init
loadBooks();