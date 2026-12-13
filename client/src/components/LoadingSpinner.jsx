export default function LoadingSpinner({ message = "Loading study tasks..." }) {
  return (
    <div className="spinner-wrapper" role="status" aria-live="polite">
      <div className="orange-spinner" />
      <p>{message}</p>
    </div>
  );
}
