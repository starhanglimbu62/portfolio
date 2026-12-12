export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <section aria-labelledby="error-state-title" className="content-state content-state--error">
      <h2 id="error-state-title">Something went wrong</h2>
      <p>{message}</p>
      <button className="text-button" onClick={onRetry} type="button">
        Try again
      </button>
    </section>
  );
}
