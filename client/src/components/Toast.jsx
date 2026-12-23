export default function Toast({ toast }) {
  if (!toast) return null;

  return (
    <div
      className={`toast ${toast.type || "info"}`}
      role="status"
      aria-live="polite"
    >
      {toast.message}
    </div>
  );
}
