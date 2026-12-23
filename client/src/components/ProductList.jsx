import ProductCard from "./ProductCard.jsx";

function SkeletonGrid() {
  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: 8 }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton-block skeleton-img" />
          <div className="skeleton-body">
            <div className="skeleton-block skeleton-line short" />
            <div className="skeleton-block skeleton-line medium" />
            <div className="skeleton-block skeleton-line" />
            <div className="skeleton-block skeleton-btn" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ProductList({
  products,
  loading,
  error,
  searchQuery,
  cartItemsById,
  addingProductId,
  onAddToCart,
  onViewDetails,
  onRetry,
  onResetSearch,
}) {
  if (loading) {
    return <SkeletonGrid />;
  }

  if (error) {
    return (
      <div className="state-panel" role="alert">
        <h3>Couldn’t load products</h3>
        <p>{error}. Make sure the Express backend is running on port 5000.</p>
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          Try Again
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="state-panel">
        <h3>No products found</h3>
        <p>
          {searchQuery
            ? `No items matched "${searchQuery}". Try a different keyword.`
            : "Try selecting a different category filter."}
        </p>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onResetSearch}
        >
          Show All Products
        </button>
      </div>
    );
  }

  return (
    <section className="product-grid" aria-label="Product catalog">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          quantityInCart={cartItemsById[product.id] || 0}
          isAdding={addingProductId === product.id}
          onAddToCart={onAddToCart}
          onViewDetails={onViewDetails}
        />
      ))}
    </section>
  );
}
