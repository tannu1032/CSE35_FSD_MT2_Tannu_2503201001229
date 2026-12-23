export default function ProductCard({
  product,
  quantityInCart,
  isAdding,
  onAddToCart,
  onViewDetails,
}) {
  const discountPct = Math.round(product.discountPercentage || 0);
  const originalPrice =
    discountPct > 0 && discountPct < 100
      ? product.price / (1 - product.discountPercentage / 100)
      : null;

  const outOfStock = typeof product.stock === "number" && product.stock <= 0;
  const lowStock = !outOfStock && typeof product.stock === "number" && product.stock <= 10;

  return (
    <article className="product-card">
      <button
        type="button"
        className="product-media"
        onClick={() => onViewDetails(product.id)}
        aria-label={`View details for ${product.title}`}
      >
        <img
          src={product.thumbnail}
          alt={product.title}
          loading="lazy"
        />
        {discountPct >= 5 && (
          <span className="discount-badge">-{discountPct}%</span>
        )}
        {quantityInCart > 0 && (
          <span className="in-cart-badge">{quantityInCart} in cart</span>
        )}
      </button>

      <div className="product-body">
        <div className="product-meta">
          <span className="category-tag">{product.category}</span>
          <span className="rating" aria-label={`Rated ${product.rating} out of 5`}>
            <span className="rating-star">★</span>
            {Number(product.rating || 0).toFixed(1)}
          </span>
        </div>

        <h3
          className="product-title"
          onClick={() => onViewDetails(product.id)}
        >
          {product.title}
        </h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-footer">
          <div className="price-row">
            <div>
              <span className="price-current">
                ${Number(product.price).toFixed(2)}
              </span>
              {originalPrice && (
                <span className="price-original">
                  ${originalPrice.toFixed(2)}
                </span>
              )}
            </div>
            <span
              className={`stock-label ${outOfStock ? "out" : lowStock ? "low" : ""}`}
            >
              {outOfStock
                ? "Out of stock"
                : lowStock
                ? `Only ${product.stock} left`
                : "In stock"}
            </span>
          </div>

          <div className="card-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={outOfStock || isAdding}
              onClick={() => onAddToCart(product.id, 1)}
            >
              {isAdding
                ? "Adding..."
                : outOfStock
                ? "Unavailable"
                : "Add to Cart"}
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onViewDetails(product.id)}
            >
              View
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
