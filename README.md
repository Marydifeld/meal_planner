## Minimal React + Express + SQLite Setup

This project has a **backend** (Express + SQLite) and a **frontend** (React + Vite) in separate folders.

### Backend (`backend`)

**Tech**: Express, SQLite (`sqlite3`).

Endpoints:
- **GET** `/api/items`: list all items.
- **POST** `/api/items`: add a new item `{ name }`.
- **DELETE** `/api/items/:id`: delete an item by id.

**Setup**

```bash
cd backend
npm install
npm run start   # or: npm run dev  (with nodemon, if installed)
```

The backend listens on `http://localhost:4000`.

### Frontend (`frontend`)

**Tech**: React + Vite.

The UI lets you:
- Add an item.
- See the list of items.
- Delete an item.

**Setup**

```bash
cd frontend
npm install
npm run dev
```

Then open the URL shown in the terminal (usually `http://localhost:5173`).

The frontend calls the backend at `http://localhost:4000/api`.

