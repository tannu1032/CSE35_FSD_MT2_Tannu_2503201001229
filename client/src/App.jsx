import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  addToCart,
  clearCart,
  fetchCart,
  fetchCartSummary,
  fetchProducts,
  removeCartItem,
  searchProducts,
  updateCartItemQuantity,
} from "./api.js";
import Header from "./components/Header.jsx";
import ProductList from "./components/ProductList.jsx";
import ProductModal from "./components/ProductModal.jsx";
import CartDrawer from "./components/CartDrawer.jsx";
import Toast from "./components/Toast.jsx";

export default function App() {
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const [cartItems, setCartItems] = useState([]);
  const [cartSummary, setCartSummary] = useState({
    totalUniqueItems: 0,
    totalItems: 0,
    subtotal: 0,
    savings: 0,
    shipping: 0,
    freeShippingThreshold: 50,
    taxRate: 0.08,
    tax: 0,
    total: 0,
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [addingProductId, setAddingProductId] = useState(null);
  const [busyCartItemId, setBusyCartItemId] = useState(null);
  const [isClearingCart, setIsClearingCart] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  // Load products from Express backend (GET /products or GET /products/search?q=...)
  const loadProducts = useCallback(async (query = "") => {
    setLoadingProducts(true);
    setProductsError("");
    try {
      const trimmed = query.trim();
      const data = trimmed
        ? await searchProducts(trimmed)
        : await fetchProducts();
      setProducts(data.products || []);
    } catch (err) {
      setProductsError(err.message || "Failed to load products");
      setProducts([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  // Sync cart items + summary from Express backend (GET /cart & GET /cart/summary)
  const syncCart = useCallback(async () => {
    try {
      const [cartData, summaryData] = await Promise.all([
        fetchCart(),
        fetchCartSummary(),
      ]);
      setCartItems(cartData.items || []);
      setCartSummary(summaryData);
    } catch (err) {
      console.error("Failed to sync cart:", err.message);
    }
  }, []);

  // Initial cart load
  useEffect(() => {
    syncCart();
  }, [syncCart]);

  // Debounced product loading & search
  useEffect(() => {
    const timer = setTimeout(() => {
      loadProducts(searchQuery);
    }, searchQuery ? 300 : 0);
    return () => clearTimeout(timer);
  }, [searchQuery, loadProducts]);

  // Build available category list from current products
  const categories = useMemo(() => {
    const unique = new Set(products.map((p) => p.category).filter(Boolean));
    return ["all", ...Array.from(unique).sort()];
  }, [products]);

  // Map productId -> quantity in cart for quick badge lookups
  const cartItemsById = useMemo(() => {
    const map = {};
    for (const item of cartItems) {
      map[item.id] = item.quantity;
    }
    return map;
  }, [cartItems]);

  // Apply local category filter and sort on top of backend results
  const visibleProducts = useMemo(() => {
    const filtered =
      selectedCategory === "all"
        ? products
        : products.filter((p) => p.category === selectedCategory);

    const list = [...filtered];
    if (sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-desc") list.sort((a, b) => b.price - a.price);
    if (sortBy === "rating-desc") list.sort((a, b) => b.rating - a.rating);
    return list;
  }, [products, selectedCategory, sortBy]);

  // Cart mutations (all routed through Express backend)
  const handleAddToCart = async (productId, quantity = 1) => {
    setAddingProductId(productId);
    try {
      const result = await addToCart(productId, quantity);
      setCartItems(result.items || []);
      if (result.summary) {
        setCartSummary(result.summary);
      } else {
        await syncCart();
      }
      showToast(result.message || "Added to cart");
      return true;
    } catch (err) {
      showToast(err.message || "Could not add item", "error");
      return false;
    } finally {
      setAddingProductId(null);
    }
  };

  const handleUpdateQuantity = async (productId, quantity) => {
    setBusyCartItemId(productId);
    try {
      const result = await updateCartItemQuantity(productId, quantity);
      setCartItems(result.items || []);
      if (result.summary) {
        setCartSummary(result.summary);
      } else {
        await syncCart();
      }
      if (quantity === 0) showToast("Item removed from cart");
    } catch (err) {
      showToast(err.message || "Could not update quantity", "error");
    } finally {
      setBusyCartItemId(null);
    }
  };

  const handleRemoveItem = async (productId) => {
    setBusyCartItemId(productId);
    try {
      const result = await removeCartItem(productId);
      setCartItems(result.items || []);
      if (result.summary) {
        setCartSummary(result.summary);
      } else {
        await syncCart();
      }
      showToast("Item removed from cart");
    } catch (err) {
      showToast(err.message || "Could not remove item", "error");
    } finally {
      setBusyCartItemId(null);
    }
  };

  const handleClearCart = async () => {
    setIsClearingCart(true);
    try {
      const result = await clearCart();
      setCartItems(result.items || []);
      if (result.summary) {
        setCartSummary(result.summary);
      } else {
        await syncCart();
      }
      showToast("Cart cleared");
    } catch (err) {
      showToast(err.message || "Could not clear cart", "error");
    } finally {
      setIsClearingCart(false);
    }
  };

  const handleResetHome = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSortBy("default");
  };

  return (
    <div className="app-shell">
      <Header
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setSelectedCategory("all");
        }}
        onSearchClear={() => {
          setSearchQuery("");
          setSelectedCategory("all");
        }}
        onResetHome={handleResetHome}
        cartCount={cartSummary.totalItems || 0}
        onOpenCart={() => {
          syncCart();
          setIsCartOpen(true);
        }}
      />

      <main className="main-content">
        <div className="container">
          <div className="hero-bar">
            <div>
              <h1 className="hero-title">
                {searchQuery.trim()
                  ? `Results for “${searchQuery.trim()}”`
                  : "Featured Products"}
              </h1>
              <p className="hero-subtitle">
                Every product and cart action flows exclusively through the Express API.
              </p>
            </div>

            <div className="toolbar-controls">
              <select
                className="filter-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter by category"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "all"
                      ? "All categories"
                      : cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>

              <select
                className="filter-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                aria-label="Sort products"
              >
                <option value="default">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating-desc">Rating: Highest</option>
              </select>

              <span className="result-pill">
                {visibleProducts.length} item{visibleProducts.length === 1 ? "" : "s"}
              </span>
            </div>
          </div>

          <ProductList
            products={visibleProducts}
            loading={loadingProducts}
            error={productsError}
            searchQuery={searchQuery}
            cartItemsById={cartItemsById}
            addingProductId={addingProductId}
            onAddToCart={handleAddToCart}
            onViewDetails={(id) => setSelectedProductId(id)}
            onRetry={() => loadProducts(searchQuery)}
            onResetSearch={handleResetHome}
          />
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>NovaCart — Responsive React + Express Shopping Cart</span>
          <span>Data served by Express backend (source: DummyJSON)</span>
        </div>
      </footer>

      <ProductModal
        productId={selectedProductId}
        onClose={() => setSelectedProductId(null)}
        onAddToCart={handleAddToCart}
        isAdding={addingProductId === selectedProductId}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        summary={cartSummary}
        busyItemId={busyCartItemId}
        isClearing={isClearingCart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
      />

      <Toast toast={toast} />
    </div>
  );
}
