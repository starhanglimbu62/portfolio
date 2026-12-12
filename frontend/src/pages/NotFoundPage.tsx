import { Link, useLocation } from "react-router-dom";

import { useSeo } from "../hooks/useSeo";

export function NotFoundPage() {
  const { pathname } = useLocation();
  useSeo({
    title: "Page not found | Star Hang Limbu",
    description: "The requested page could not be found.",
    canonical: pathname,
  });

  return (
    <main id="main" tabIndex={-1}>
      <section className="not-found page-section">
        <p className="eyebrow">404</p>
        <h1 tabIndex={-1}>Page not found</h1>
        <p>The page you requested does not exist.</p>
        <Link className="primary-link" to="/">
          Return home
        </Link>
      </section>
    </main>
  );
}
