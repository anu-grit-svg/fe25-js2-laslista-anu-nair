# Reading List (Assignment 1)

A simple web app where users can:

- View all books
- Add a new book
- Delete a book
- Toggle favorite (true/false)
- Filter (all / favorites only)
- Sort (title, author, created order)

Backend: Firebase Firestore  
Frontend: Vanilla JavaScript (ES modules)

## Requirements fulfilled

- Firebase backend (Firestore)
- OOP: `Book` class (each rendered book is an instance)
- FP: pure filter & sort functions
- CRUD + favorite toggle
- Filter + sort works together
- Deployable via GitHub Pages / Netlify

## Setup

1. Create a Firebase project
2. Enable Firestore Database (Test mode)
3. Add a Web App and copy the config object
4. Paste config into `config.public.js`:
   `window.__FIREBASE_CONFIG__ = { ... }`

## Firestore rules (for testing only)

Firestore → Rules:
