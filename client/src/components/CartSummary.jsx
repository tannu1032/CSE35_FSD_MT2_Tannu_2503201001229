export default function CartSummary({ summary }) {
  if (!summary) return null;

  const threshold = summary.freeShippingThreshold ?? 50;
  const remaining = Math.max(0, threshold - summary.subtotal);
  const progress = Math.min(100, (summary.subtotal / threshold) * 100);

  return (
    <div>
      <div className="shipping-progress">
        {remaining === 0 ? (
          <span>You’ve unlocked free standard shipping!</span>
        ) : (
          <span>
            Add <strong>${remaining.toFixed(2)}</strong> more for free shipping
          </span>
        )}
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <div className="summary-rows">
        <div className="summary-row">
          <span>Items ({summary.totalItems})</span>
          <span>${Number(summary.subtotal).toFixed(2)}</span>
        </div>
        {summary.savings > 0 && (
          <div className="summary-row savings">
            <span>Product savings included</span>
            <span>-${Number(summary.savings).toFixed(2)}</span>
          </div>
        )}
        <div className="summary-row">
          <span>Shipping</span>
          <span>
            {summary.shipping === 0
              ? "Free"
              : `$${Number(summary.shipping).toFixed(2)}`}
          </span>
        </div>
        <div className="summary-row">
          <span>Estimated tax ({Math.round((summary.taxRate ?? 0.08) * 100)}%)</span>
          <span>${Number(summary.tax).toFixed(2)}</span>
        </div>
        <div className="summary-row total">
          <span>Total</span>
          <span>${Number(summary.total).toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
