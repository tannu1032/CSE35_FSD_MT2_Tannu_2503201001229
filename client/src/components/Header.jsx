export default function Header({
  searchQuery,
  onSearchChange,
  onSearchClear,
  onResetHome,
  cartCount,
  onOpenCart,
}) {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <button
          type="button"
          className="brand"
          onClick={onResetHome}
          aria-label="NovaCart home"
        >
          <span className="brand-mark">N</span>
          <span className="brand-text">
            <span className="brand-name">NovaCart</span>
            <span className="brand-sub">Express + React Store</span>
          </span>
        </button>

        <form
          className="search-form"
          onSubmit={(e) => e.preventDefault()}
          role="search"
        >
          <span className="search-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </span>
          <input
            type="search"
            className="search-input"
            placeholder="Search products (e.g. phone, laptop, perfume)..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search products"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              onClick={onSearchClear}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </form>

        <button
          type="button"
          className="cart-trigger"
          onClick={onOpenCart}
          aria-label={`Open shopping cart with ${cartCount} item${cartCount === 1 ? "" : "s"}`}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          </svg>
          <span className="cart-trigger-label">Cart</span>
          <span className="cart-badge">{cartCount}</span>
        </button>
      </div>
    </header>
  );
}
