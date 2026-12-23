import { useEffect, useState } from "react";
import { fetchProductById } from "../api.js";

export default function ProductModal({
  productId,
  onClose,
  onAddToCart,
  isAdding,
}) {
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState("");
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (!productId) return;
    let active = true;

    setLoading(true);
    setError("");
    setQuantity(1);

    fetchProductById(productId)
      .then((data) => {
        if (!active) return;
        setProduct(data);
        setSelectedImage(data.images?.[0] || data.thumbnail || "");
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Failed to load product details");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!productId) return null;

  const images =
    product?.images?.length > 0
      ? product.images
      : product?.thumbnail
      ? [product.thumbnail]
      : [];

  const maxStock = typeof product?.stock === "number" ? product.stock : 99;
  const outOfStock = maxStock <= 0;

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <button
          type="button"
          className="modal-close"
          onClick={onClose}
          aria-label="Close product details"
        >
          ×
        </button>

        {loading ? (
          <div className="state-panel" style={{ border: "none", margin: 0 }}>
            <h3>Loading product details...</h3>
            <p>Fetching fresh information from the backend server.</p>
          </div>
        ) : error ? (
          <div className="state-panel" style={{ border: "none", margin: 0 }}>
            <h3>Unable to load product</h3>
            <p>{error}</p>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        ) : (
          <div className="modal-grid">
            <div className="modal-gallery">
              <div className="modal-main-image">
                <img src={selectedImage} alt={product.title} />
              </div>
              {images.length > 1 && (
                <div className="thumb-row">
                  {images.map((imgUrl, idx) => (
                    <button
                      type="button"
                      key={imgUrl + idx}
                      className={`thumb-btn ${selectedImage === imgUrl ? "active" : ""}`}
                      onClick={() => setSelectedImage(imgUrl)}
                      aria-label={`View image ${idx + 1}`}
                    >
                      <img src={imgUrl} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="modal-details">
              <div className="product-meta">
                <span className="category-tag">{product.category}</span>
                <span className="rating">
                  <span className="rating-star">★</span>
                  {Number(product.rating || 0).toFixed(1)}
                </span>
              </div>

              <h2 className="modal-title">{product.title}</h2>
              {product.brand && (
                <span className="modal-brand">Brand: {product.brand}</span>
              )}

              <div>
                <span className="price-current" style={{ fontSize: "1.6rem" }}>
                  ${Number(product.price).toFixed(2)}
                </span>
                {product.discountPercentage > 0 && (
                  <span
                    className="stock-label"
                    style={{ marginLeft: "10px", fontSize: "0.85rem" }}
                  >
                    Save {Math.round(product.discountPercentage)}%
                  </span>
                )}
              </div>

              <p className="modal-description">{product.description}</p>

              <div className="modal-specs">
                <div>
                  <span className="spec-label">Availability</span>
                  <span className="spec-value">
                    {outOfStock ? "Out of stock" : `${maxStock} in stock`}
                  </span>
                </div>
                <div>
                  <span className="spec-label">SKU</span>
                  <span className="spec-value">{product.sku || `#${product.id}`}</span>
                </div>
                {product.shippingInformation && (
                  <div>
                    <span className="spec-label">Shipping</span>
                    <span className="spec-value">{product.shippingInformation}</span>
                  </div>
                )}
                {product.warrantyInformation && (
                  <div>
                    <span className="spec-label">Warranty</span>
                    <span className="spec-value">{product.warrantyInformation}</span>
                  </div>
                )}
              </div>

              <div className="modal-buy-row">
                <div className="qty-stepper" aria-label="Select quantity">
                  <button
                    type="button"
                    className="qty-btn"
                    disabled={quantity <= 1 || outOfStock}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="qty-value">{quantity}</span>
                  <button
                    type="button"
                    className="qty-btn"
                    disabled={quantity >= maxStock || outOfStock}
                    onClick={() => setQuantity((q) => Math.min(maxStock, q + 1))}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={outOfStock || isAdding}
                  onClick={async () => {
                    const ok = await onAddToCart(product.id, quantity);
                    if (ok) onClose();
                  }}
                >
                  {isAdding
                    ? "Adding..."
                    : outOfStock
                    ? "Out of Stock"
                    : `Add ${quantity} to Cart`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
