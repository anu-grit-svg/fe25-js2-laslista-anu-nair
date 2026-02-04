import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

// OOP requirement: Book class
export class Book {
  constructor(id, title, author, favorite = false, createdAtMs = 0) {
    this.id = id;
    this.title = title;
    this.author = author;
    this.favorite = Boolean(favorite);
    this.createdAtMs = Number(createdAtMs) || 0;
  }
}

function getFirebaseConfig() {
  const cfg = window.__FIREBASE_CONFIG__;
  if (!cfg || !cfg.projectId) throw new Error("Firebase config missing. Fill config.public.js");
  return cfg;
}

const app = initializeApp(getFirebaseConfig());
const db = getFirestore(app);
const BOOKS_COLLECTION = "books";

function normalizeDocToBook(firestoreDoc) {
  const data = firestoreDoc.data() || {};
  const createdAtMs =
    (data.createdAt && typeof data.createdAt.toMillis === "function")
      ? data.createdAt.toMillis()
      : 0;

  return new Book(
    firestoreDoc.id,
    String(data.title || "").trim(),
    String(data.author || "").trim(),
    Boolean(data.favorite),
    createdAtMs
  );
}

export async function fetchBooks() {
  const snap = await getDocs(collection(db, BOOKS_COLLECTION));
  return snap.docs.map(normalizeDocToBook);
}

export async function createBook({ title, author, favorite }) {
  const cleanTitle = String(title || "").trim();
  const cleanAuthor = String(author || "").trim();

  if (!cleanTitle || !cleanAuthor) throw new Error("Title and author are required.");

  await addDoc(collection(db, BOOKS_COLLECTION), {
    title: cleanTitle,
    author: cleanAuthor,
    favorite: Boolean(favorite),
    createdAt: serverTimestamp(),
  });
}

export async function removeBook(bookId) {
  if (!bookId) throw new Error("Missing book id.");
  await deleteDoc(doc(db, BOOKS_COLLECTION, bookId));
}

export async function setFavorite(bookId, favorite) {
  if (!bookId) throw new Error("Missing book id.");
  await updateDoc(doc(db, BOOKS_COLLECTION, bookId), { favorite: Boolean(favorite) });
}