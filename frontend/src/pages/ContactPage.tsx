import { EmptyState } from "../components/EmptyState";
import { SocialLinks } from "../components/SocialLinks";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

export function ContactPage() {
  useSeo({
    title: "Contact | Star Hang Limbu",
    description: "Contact Star Hang Limbu about software engineering opportunities and projects.",
    canonical: "/contact",
  });
  const profile = portfolio.profile;
  const email = profile?.email.trim();

  return (
    <main className="contact-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Get in touch</p>
        <h1 tabIndex={-1}>Contact</h1>
        <p className="page-intro">
          The easiest way to reach me is by email. I’m open to internships, junior software engineering roles, and project collaborations.
        </p>
      </header>

      <div className="contact-layout">
        <div>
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
            <p className="eyebrow" style={{ marginBottom: "0.75rem" }}>Elsewhere</p>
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
            <p className="eyebrow">Relevant roles</p>
            <p>Backend, full-stack, or AI-integrated software engineering roles.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
