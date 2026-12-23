import express from "express";
import cors from "cors";

const app = express();
const PORT = process.env.PORT || 5000;
const DUMMYJSON_BASE = "https://dummyjson.com/products";

// Middleware
app.use(cors());
app.use(express.json());

// In-memory cart storage (keyed by product id via array operations)
let cart = [];

// Helper: round currency values to 2 decimal places
const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

// Helper: fetch JSON from DummyJSON with clear error handling
async function fetchFromDummyJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(`Upstream API error: ${response.status} ${response.statusText}`);
    error.status = response.status;
    throw error;
  }
  return response.json();
}

// Helper: compute summary totals from current cart
function calculateCartSummary() {
  const totalUniqueItems = cart.length;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = round2(
    cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  );
  const savings = round2(
    cart.reduce((sum, item) => {
      const discountPct = Number(item.discountPercentage) || 0;
      if (discountPct <= 0 || discountPct >= 100) return sum;
      const originalPrice = item.price / (1 - discountPct / 100);
      return sum + (originalPrice - item.price) * item.quantity;
    }, 0)
  );
  const shipping = subtotal === 0 ? 0 : subtotal >= 50 ? 0 : 4.99;
  const taxRate = 0.08;
  const tax = round2(subtotal * taxRate);
  const total = round2(subtotal + shipping + tax);

  return {
    totalUniqueItems,
    totalItems,
    subtotal,
    savings,
    shipping,
    freeShippingThreshold: 50,
    taxRate,
    tax,
    total,
  };
}

// Health check
app.get("/", (_req, res) => {
  res.json({
    status: "ok",
    message: "Shopping Cart API is running",
    endpoints: [
      "GET /products",
      "GET /products/search?q=phone",
      "GET /products/:id",
      "POST /cart",
      "GET /cart",
      "GET /cart/summary",
      "PUT /cart/:id",
      "DELETE /cart/:id",
      "DELETE /cart/",
    ],
  });
});

// ============================================================
// PRODUCT ROUTES (Source: https://dummyjson.com/products)
// ============================================================

// GET /products - Get all products (supports optional ?limit=30&skip=0)
app.get("/products", async (req, res, next) => {
  try {
    const params = new URLSearchParams();
    if (req.query.limit !== undefined) params.set("limit", String(req.query.limit));
    if (req.query.skip !== undefined) params.set("skip", String(req.query.skip));
    if (req.query.sortBy !== undefined) params.set("sortBy", String(req.query.sortBy));
    if (req.query.order !== undefined) params.set("order", String(req.query.order));

    const queryString = params.toString();
    const url = queryString ? `${DUMMYJSON_BASE}?${queryString}` : DUMMYJSON_BASE;
    const data = await fetchFromDummyJson(url);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /products/search?q=phone - Search products
// NOTE: Must be registered BEFORE /products/:id so "search" isn't treated as an :id
app.get("/products/search", async (req, res, next) => {
  try {
    const q = String(req.query.q ?? "").trim();
    if (!q) {
      const data = await fetchFromDummyJson(DUMMYJSON_BASE);
      return res.json(data);
    }

    const url = `${DUMMYJSON_BASE}/search?q=${encodeURIComponent(q)}`;
    const data = await fetchFromDummyJson(url);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// GET /products/:id - Get product by ID
app.get("/products/:id", async (req, res, next) => {
  try {
    const productId = Number(req.params.id);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: "Product ID must be a positive integer" });
    }

    const product = await fetchFromDummyJson(`${DUMMYJSON_BASE}/${productId}`);
    res.json(product);
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: "Product not found" });
    }
    next(err);
  }
});

// ============================================================
// CART ROUTES
// ============================================================

// GET /cart/summary - Get cart totals summary
// NOTE: Registered before parameterized /cart/:id routes
app.get("/cart/summary", (_req, res) => {
  res.json(calculateCartSummary());
});

// GET /cart - Show all items in cart
app.get("/cart", (_req, res) => {
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  res.json({
    items: cart,
    totalItems,
  });
});

// POST /cart - Add item to cart
// Body: { productId: number, quantity?: number }
app.post("/cart", async (req, res, next) => {
  try {
    const productId = Number(req.body?.productId ?? req.body?.id);
    const quantity = req.body?.quantity === undefined ? 1 : Number(req.body.quantity);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: "Valid productId is required" });
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: "Quantity must be a positive integer" });
    }

    // Fetch authoritative product details from DummyJSON on the backend
    const product = await fetchFromDummyJson(`${DUMMYJSON_BASE}/${productId}`);

    if (typeof product.stock === "number" && product.stock <= 0) {
      return res.status(400).json({ error: "This product is currently out of stock" });
    }

    const existing = cart.find((item) => item.id === product.id);
    const nextQty = existing ? existing.quantity + quantity : quantity;

    if (typeof product.stock === "number" && nextQty > product.stock) {
      return res.status(400).json({
        error: `Only ${product.stock} unit(s) available in stock`,
      });
    }

    if (existing) {
      existing.quantity = nextQty;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        discountPercentage: product.discountPercentage ?? 0,
        category: product.category,
        brand: product.brand ?? "",
        thumbnail: product.thumbnail,
        stock: product.stock ?? 99,
        quantity: nextQty,
      });
    }

    res.status(existing ? 200 : 201).json({
      message: existing ? "Cart item quantity updated" : "Item added to cart",
      items: cart,
      summary: calculateCartSummary(),
    });
  } catch (err) {
    if (err.status === 404) {
      return res.status(404).json({ error: "Product not found" });
    }
    next(err);
  }
});

// PUT /cart/:id - Update quantity of an item in the cart
// Body: { quantity: number } (0 removes the item)
app.put("/cart/:id", (req, res) => {
  const productId = Number(req.params.id);
  const quantity = Number(req.body?.quantity);

  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: "Product ID must be a positive integer" });
  }
  if (!Number.isInteger(quantity) || quantity < 0) {
    return res.status(400).json({ error: "Quantity must be a non-negative integer" });
  }

  const index = cart.findIndex((item) => item.id === productId);
  if (index === -1) {
    return res.status(404).json({ error: "Item not found in cart" });
  }

  if (quantity === 0) {
    cart.splice(index, 1);
    return res.json({
      message: "Item removed from cart",
      items: cart,
      summary: calculateCartSummary(),
    });
  }

  if (quantity > cart[index].stock) {
    return res.status(400).json({
      error: `Only ${cart[index].stock} unit(s) available in stock`,
    });
  }

  cart[index].quantity = quantity;
  res.json({
    message: "Cart item quantity updated",
    item: cart[index],
    items: cart,
    summary: calculateCartSummary(),
  });
});

// DELETE /cart/:id - Remove a single item from the cart
app.delete("/cart/:id", (req, res) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: "Product ID must be a positive integer" });
  }

  const index = cart.findIndex((item) => item.id === productId);
  if (index === -1) {
    return res.status(404).json({ error: "Item not found in cart" });
  }

  const [removed] = cart.splice(index, 1);
  res.json({
    message: "Item removed from cart",
    removed,
    items: cart,
    summary: calculateCartSummary(),
  });
});

// DELETE /cart/ - Clear the entire cart (matches both /cart and /cart/)
app.delete("/cart", (_req, res) => {
  cart = [];
  res.json({
    message: "Cart cleared",
    items: cart,
    summary: calculateCartSummary(),
  });
});

// 404 fallback
app.use((_req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message);
  const status = err.status && err.status >= 400 && err.status < 600 ? err.status : 500;
  res.status(status).json({
    error: status >= 500 ? "Failed to communicate with product service" : err.message,
  });
});

app.listen(PORT, () => {
  console.log(`Express server running at http://localhost:${PORT}`);
});
