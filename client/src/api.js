// Centralized API client — communicates EXCLUSIVELY with the Express backend.
// In dev, Vite proxies /products and /cart to http://localhost:5000.
// To point to another host, set VITE_API_URL (e.g., http://localhost:5000).
const API_BASE = import.meta.env.VITE_API_URL || "";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error || `Request failed (${response.status})`);
  }

  return data;
}

// Products API
export const fetchProducts = () => request("/products?limit=30");

export const searchProducts = (query) =>
  request(`/products/search?q=${encodeURIComponent(query)}`);

export const fetchProductById = (id) => request(`/products/${id}`);

// Cart API
export const fetchCart = () => request("/cart");

export const fetchCartSummary = () => request("/cart/summary");

export const addToCart = (productId, quantity = 1) =>
  request("/cart", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });

export const updateCartItemQuantity = (productId, quantity) =>
  request(`/cart/${productId}`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });

export const removeCartItem = (productId) =>
  request(`/cart/${productId}`, {
    method: "DELETE",
  });

export const clearCart = () =>
  request("/cart/", {
    method: "DELETE",
  });
