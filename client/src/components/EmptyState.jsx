export default function EmptyState({ title, message, children }) {
  return (
    <div className="empty-state">
      <h3>{title}</h3>
      {message && <p>{message}</p>}
      {children && <div className="empty-actions">{children}</div>}
    </div>
  );
}
