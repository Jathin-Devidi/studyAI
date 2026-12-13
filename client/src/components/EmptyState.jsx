export default function EmptyState({
  title = "No study tasks yet",
  description = "Add your first study task above or clear your active search filters.",
  actionLabel,
  onAction
}) {
  return (
    <div className="empty-state">
      <div className="empty-icon" aria-hidden="true">📚</div>
      <h3>{title}</h3>
      <p>{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          className="btn-submit"
          style={{ marginTop: "1rem" }}
          onClick={onAction}
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
