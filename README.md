# NovaCart — Responsive Shopping Cart (React + Express)

A full-stack shopping cart application built from scratch using **React (Vite)** for the frontend and **Express** for the backend.

- Product data source (backend only): `https://dummyjson.com/products`
- React communicates **exclusively** with the Express backend (`/products` and `/cart` endpoints via Vite proxy in dev, or `VITE_API_URL` in production).

## Project Structure

```text
shopping-cart-app/
├── server/
│   ├── package.json
│   └── server.js              # Express API server (all 9 endpoints)
└── client/
    ├── package.json
    ├── vite.config.js         # Vite proxy -> http://localhost:5000
    ├── index.html
    └── src/
        ├── main.jsx           # React entry point
        ├── index.css          # Responsive design system
        ├── api.js             # Centralized fetch client (Express only)
        ├── App.jsx            # State management & API orchestration
        └── components/
            ├── Header.jsx
            ├── ProductList.jsx
            ├── ProductCard.jsx
            ├── ProductModal.jsx
            ├── CartDrawer.jsx
            ├── CartSummary.jsx
            └── Toast.jsx
```

## Backend API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/products` | Get all products (supports `?limit=&skip=&sortBy=&order=`) |
| `GET` | `/products/search?q=phone` | Search products by keyword |
| `GET` | `/products/:id` | Get a single product by ID |
| `POST` | `/cart` | Add item (`{ productId, quantity }`) |
| `GET` | `/cart` | Show all items currently in the cart |
| `GET` | `/cart/summary` | Get cart summary (items, subtotal, savings, shipping, tax, total) |
| `PUT` | `/cart/:id` | Update quantity (`{ quantity }`, `0` removes the item) |
| `DELETE` | `/cart/:id` | Remove a single item from the cart |
| `DELETE` | `/cart/` | Clear the entire cart |

## How to Run Locally

> **Windows PowerShell tip:** If `npm` fails with an execution policy error (`npm.ps1 cannot be loaded`), run `npm.cmd` instead.

### 1. Start the Express Backend

```powershell
cd server
npm.cmd install
npm.cmd run dev
```

The backend runs at `http://localhost:5000`.

### 2. Start the React Frontend (new terminal)

```powershell
cd client
npm.cmd install   # already installed if created via Antigravity
npm.cmd run dev
```

Open the URL shown by Vite (default: `http://localhost:5173`).

### 3. Production Build

```powershell
cd client
npm.cmd run build
```

When hosting the frontend separately from the backend, set `VITE_API_URL=http://localhost:5000` (or your deployed API URL) before building.
