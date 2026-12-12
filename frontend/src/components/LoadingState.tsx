export function LoadingState({ label = "Loading content" }: { label?: string }) {
  return (
    <div aria-label={label} aria-live="polite" className="loading-state" role="status">
      <span className="loading-state__line loading-state__line--long" />
      <span className="loading-state__line" />
      <span className="loading-state__line loading-state__line--short" />
    </div>
  );
}
