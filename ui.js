export const FILTERS = {
  ALL: "all",
  FAVORITES: "favorites",
};

export const SORTS = {
  TITLE_ASC: "title-asc",
  TITLE_DESC: "title-desc",
  AUTHOR_ASC: "author-asc",
  AUTHOR_DESC: "author-desc",
  CREATED_ASC: "created-asc",
  CREATED_DESC: "created-desc",
};

// FP: pure filter
export function filterBooks(books, filterKey) {
  if (filterKey === FILTERS.FAVORITES) return books.filter((b) => b.favorite);
  return books;
}

// FP: pure sort (clone then sort)
export function sortBooks(books, sortKey) {
  const copy = [...books];

  const byTitleAsc = (a, b) => a.title.localeCompare(b.title, "en");
  const byAuthorAsc = (a, b) => a.author.localeCompare(b.author, "en");
  const byCreatedAsc = (a, b) => (a.createdAtMs || 0) - (b.createdAtMs || 0);

  switch (sortKey) {
    case SORTS.TITLE_ASC:
      return copy.sort(byTitleAsc);
    case SORTS.TITLE_DESC:
      return copy.sort((a, b) => byTitleAsc(b, a));
    case SORTS.AUTHOR_ASC:
      return copy.sort(byAuthorAsc);
    case SORTS.AUTHOR_DESC:
      return copy.sort((a, b) => byAuthorAsc(b, a));
    case SORTS.CREATED_ASC:
      return copy.sort(byCreatedAsc);
    case SORTS.CREATED_DESC:
    default:
      return copy.sort((a, b) => byCreatedAsc(b, a));
  }
}

export function applyFilterAndSort(books, filterKey, sortKey) {
  return sortBooks(filterBooks(books, filterKey), sortKey);
}

export function setStatus(el, message, type = "info") {
  if (!el) return;
  const prefix = type === "error" ? "⚠️ " : type === "success" ? "✅ " : "ℹ️ ";
  el.textContent = message ? `${prefix}${message}` : "";
}

export function renderBooks({ listEl, emptyEl, metaCountEl, books }) {
  listEl.innerHTML = "";

  if (!books.length) {
    emptyEl.hidden = false;
    metaCountEl.textContent = "0";
    return;
  }

  emptyEl.hidden = true;
  metaCountEl.textContent = String(books.length);

  for (const book of books) {
    const li = document.createElement("li");
    li.className = `item ${book.favorite ? "fav" : ""}`;
    li.dataset.id = book.id;

    const left = document.createElement("div");

    const title = document.createElement("p");
    title.className = "itemTitle";
    title.textContent = book.title || "(No title)";

    const author = document.createElement("p");
    author.className = "itemAuthor";
    author.textContent = book.author || "(No author)";

    const badge = document.createElement("div");
    badge.className = "badge";
    badge.textContent = book.favorite ? "⭐ Favorite" : "☆ Not favorite";

    left.append(title, author, badge);

    const actions = document.createElement("div");
    actions.className = "itemActions";

    const favBtn = document.createElement("button");
    favBtn.className = "iconBtn";
    favBtn.type = "button";
    favBtn.title = book.favorite ? "Remove favorite" : "Mark as favorite";
    favBtn.dataset.action = "toggleFavorite";
    favBtn.textContent = book.favorite ? "⭐" : "☆";

    const delBtn = document.createElement("button");
    delBtn.className = "iconBtn danger";
    delBtn.type = "button";
    delBtn.title = "Delete book";
    delBtn.dataset.action = "deleteBook";
    delBtn.textContent = "🗑️";

    actions.append(favBtn, delBtn);
    li.append(left, actions);

    listEl.appendChild(li);
  }
}

export function labelFilter(filterKey) {
  return filterKey === "favorites" ? "Only favorites" : "All";
}

export function labelSort(sortKey) {
  switch (sortKey) {
    case "title-asc": return "Title: A → Z";
    case "title-desc": return "Title: Z → A";
    case "author-asc": return "Author: A → Z";
    case "author-desc": return "Author: Z → A";
    case "created-asc": return "Added: first → last";
    case "created-desc":
    default:
      return "Added: last → first";
  }
}