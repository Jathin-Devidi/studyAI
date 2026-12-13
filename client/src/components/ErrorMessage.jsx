export default function ErrorMessage({ message, onRetry }) {
  if (!message) return null;

  return (
    <div className="error-box" role="alert">
      <div>
        <strong>Unable to load data</strong>
        <p>{message}</p>
      </div>
      {onRetry && (
        <button type="button" className="btn-retry" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  );
}
