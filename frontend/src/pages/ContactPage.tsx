import { ContactForm } from "../components/ContactForm";
import { useSeo } from "../hooks/useSeo";

export function ContactPage() {
  useSeo({
    title: "Contact | Star Hang Limbu",
    description: "Contact Star Hang Limbu.",
    canonical: "/contact",
  });

  return (
    <main className="contact-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Get in touch</p>
        <h1 tabIndex={-1}>Contact</h1>
      </header>
      <p className="contact-page__intro">
        Send a message about a role, project, or collaboration.
      </p>
      <ContactForm />
    </main>
  );
}
