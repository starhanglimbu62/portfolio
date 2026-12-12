export function EmptyState({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <section className="content-state content-state--empty">
      <h2>{title}</h2>
      <p>{message}</p>
    </section>
  );
}
