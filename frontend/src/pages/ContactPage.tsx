import { useState, type FormEvent } from "react";

import { EmptyState } from "../components/EmptyState";
import { SocialLinks } from "../components/SocialLinks";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

export function ContactPage() {
  useSeo({
    title: "Contact | Star Hang Limbu",
    description:
      "Contact Star Hang Limbu about software engineering internships, junior roles, and project collaborations.",
    canonical: "/contact",
  });
  const profile = portfolio.profile;
  const email = profile?.email.trim();
  const [name, setName] = useState("");
  const [senderEmail, setSenderEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "ready">("idle");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email) return;
    const fullSubject = subject.trim() || "Portfolio contact";
    const body = [
      `Name: ${name.trim()}`,
      `Email: ${senderEmail.trim()}`,
      "",
      message.trim(),
    ].join("\n");
    const mailto = `mailto:${email}?subject=${encodeURIComponent(fullSubject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    setStatus("ready");
  }

  return (
    <main className="contact-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Get in touch</p>
        <h1 tabIndex={-1}>Contact</h1>
        <p className="page-intro">
          The easiest way to reach me is by email. I’m open to internships, junior
          software engineering roles, and project collaborations.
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

          {email ? (
            <form className="contact-form" onSubmit={handleSubmit}>
              <p className="eyebrow contact-form__label">Send a message</p>
              <p className="contact-form__note">
                This form opens your email app with the message details. No data is stored by this website.
              </p>
              <label className="contact-form__field">
                <span>Name</span>
                <input
                  autoComplete="name"
                  name="name"
                  onChange={(e) => setName(e.target.value)}
                  required
                  type="text"
                  value={name}
                />
              </label>
              <label className="contact-form__field">
                <span>Your email</span>
                <input
                  autoComplete="email"
                  name="email"
                  onChange={(e) => setSenderEmail(e.target.value)}
                  required
                  type="email"
                  value={senderEmail}
                />
              </label>
              <label className="contact-form__field">
                <span>Subject</span>
                <input
                  name="subject"
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  type="text"
                  value={subject}
                />
              </label>
              <label className="contact-form__field">
                <span>Message</span>
                <textarea
                  name="message"
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={6}
                  value={message}
                />
              </label>
              <div className="contact-form__actions">
                <button className="primary-link" type="submit">
                  Open email draft
                </button>
                {status === "ready" ? (
                  <p className="contact-form__status" role="status">
                    Your email app should open with a draft. If it didn’t, use{" "}
                    <a href={`mailto:${email}`}>{email}</a>.
                  </p>
                ) : null}
              </div>
            </form>
          ) : null}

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
            <p>Backend, full-stack, or applied AI software engineering roles.</p>
          </div>
        </div>
      </div>
    </main>
  );
}
