import { EmptyState } from "../components/EmptyState";
import { SocialLinks } from "../components/SocialLinks";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

export function ContactPage() {
  useSeo({
    title: "Contact | Star Hang Limbu",
    description: "Contact Star Hang Limbu.",
    canonical: "/contact",
  });
  const profile = portfolio.profile;
  const email = profile?.email.trim();

  return (
    <main className="contact-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Get in touch</p>
        <h1 tabIndex={-1}>Contact</h1>
      </header>

      <div className="contact-layout">
        <div>
          <p className="contact-page__intro">
            {email
              ? "I’m open to internships, junior roles, and project collaborations. The simplest way to reach me is by email."
              : "Contact information will appear here when it is available."}
          </p>
          {email ? (
            <a className="contact-email-large" href={`mailto:${email}`}>
              {email}
            </a>
          ) : (
            <EmptyState
              message="A verified contact email has not been added yet."
              title="Email not available"
            />
          )}
          <div style={{ marginTop: "2rem" }}>
            <SocialLinks links={portfolio.socialLinks} />
          </div>
        </div>

        <div className="contact-details">
          <div className="contact-detail">
            <p className="eyebrow">Location</p>
            <p>{profile?.location || "Kathmandu, Nepal"}</p>
          </div>
          <div className="contact-detail">
            <p className="eyebrow">Availability</p>
            <p>{profile?.availability.note || "Open to opportunities."}</p>
          </div>
          <div className="contact-detail">
            <p className="eyebrow">Good for</p>
            <p>Internships, entry-level software engineering roles, backend/full-stack work, and AI/ML projects.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
