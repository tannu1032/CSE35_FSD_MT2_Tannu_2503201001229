import { useEffect } from "react";
import CartSummary from "./CartSummary.jsx";

export default function CartDrawer({
  isOpen,
  items,
  summary,
  busyItemId,
  isClearing,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="drawer-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="drawer-panel">
        <div className="drawer-header">
          <h2>
            Your Cart
            <span className="cart-badge">{summary?.totalItems ?? 0}</span>
          </h2>
          <button
            type="button"
            className="modal-close"
            style={{ position: "static" }}
            onClick={onClose}
            aria-label="Close cart"
          >
            ×
          </button>
        </div>

        <div className="drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ margin: "0 auto", color: "#98a2b3" }}>
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <h3>Your cart is empty</h3>
              <p>Browse our products and add your favorites to get started.</p>
              <button type="button" className="btn btn-primary" onClick={onClose}>
                Continue Shopping
              </button>
            </div>
          ) : (
            items.map((item) => {
              const isBusy = busyItemId === item.id || isClearing;
              return (
                <div className="cart-item" key={item.id}>
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="cart-item-img"
                  />
                  <div className="cart-item-info">
                    <div className="cart-item-top">
                      <div style={{ minWidth: 0 }}>
                        <h4 className="cart-item-title" title={item.title}>
                          {item.title}
                        </h4>
                        <span className="cart-item-unit">
                          ${Number(item.price).toFixed(2)} each
                        </span>
                      </div>
                      <button
                        type="button"
                        className="icon-delete"
                        disabled={isBusy}
                        onClick={() => onRemoveItem(item.id)}
                        aria-label={`Remove ${item.title} from cart`}
                        title="Remove item"
                      >
                        ✕
                      </button>
                    </div>

                    <div className="cart-item-bottom">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          className="qty-btn"
                          disabled={isBusy}
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity - 1)
                          }
                          aria-label={`Decrease quantity of ${item.title}`}
                        >
                          −
                        </button>
                        <span className="qty-value">{item.quantity}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          disabled={isBusy || item.quantity >= item.stock}
                          onClick={() =>
                            onUpdateQuantity(item.id, item.quantity + 1)
                          }
                          aria-label={`Increase quantity of ${item.title}`}
                        >
                          +
                        </button>
                      </div>

                      <span className="cart-line-total">
                        ${(Number(item.price) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="drawer-footer">
            <CartSummary summary={summary} />
            <div className="drawer-actions">
              <button
                type="button"
                className="btn btn-primary btn-full"
                onClick={onClose}
              >
                Continue Shopping
              </button>
              <button
                type="button"
                className="btn btn-danger-outline btn-full"
                disabled={isClearing}
                onClick={onClearCart}
              >
                {isClearing ? "Clearing Cart..." : "Clear Cart"}
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
