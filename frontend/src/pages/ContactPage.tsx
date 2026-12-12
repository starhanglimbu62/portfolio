import { EmptyState } from "../components/EmptyState";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

export function ContactPage() {
  useSeo({
    title: "Contact | Star Hang Limbu",
    description: "Contact Star Hang Limbu.",
    canonical: "/contact",
  });
  const email = portfolio.profile?.email.trim();

  return (
    <main className="contact-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Get in touch</p>
        <h1 tabIndex={-1}>Contact</h1>
      </header>
      <p className="contact-page__intro">
        {email
          ? "For roles, projects, or collaborations, get in touch by email."
          : "Contact information will appear here when it is available."}
      </p>
      {email ? (
        <a className="primary-link" href={`mailto:${email}`}>
          {email}
          <ArrowUpRight />
        </a>
      ) : (
        <EmptyState
          message="A verified contact email has not been added yet."
          title="Email not available"
        />
      )}
    </main>
  );
}
