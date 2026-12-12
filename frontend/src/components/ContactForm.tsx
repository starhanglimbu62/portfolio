import { useState, type FormEvent } from "react";

import { ApiError, request } from "../lib/api";
import type { ContactSubmission } from "../types/api";

type ContactField = keyof ContactSubmission;
type VisibleContactField = Exclude<ContactField, "website">;

const initialValues: ContactSubmission = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

const fieldLabels: Record<VisibleContactField, string> = {
  name: "Name",
  email: "Email",
  subject: "Subject",
  message: "Message",
};

const visibleFields = Object.keys(fieldLabels) as VisibleContactField[];

function readFieldErrors(detail: unknown): Partial<Record<VisibleContactField, string>> {
  if (typeof detail !== "object" || detail === null) {
    return {};
  }

  const errors: Partial<Record<VisibleContactField, string>> = {};
  for (const field of visibleFields) {
    const messages = (detail as Record<string, unknown>)[field];
    if (Array.isArray(messages)) {
      const message = messages.find((item): item is string => typeof item === "string");
      if (message) {
        errors[field] = message;
      }
    }
  }
  return errors;
}

export function ContactForm() {
  const [values, setValues] = useState(initialValues);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<VisibleContactField, string>>
  >({});
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  function updateField(field: ContactField, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    setSubmissionError(null);
    if (field !== "website") {
      setFieldErrors((current) => {
        const next = { ...current };
        delete next[field];
        return next;
      });
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsPending(true);
    setFieldErrors({});
    setSubmissionError(null);

    try {
      await request<{ detail: string }>("/api/contact/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      setIsSubmitted(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 400) {
        const errors = readFieldErrors(error.detail);
        if (Object.keys(errors).length) {
          setFieldErrors(errors);
        } else {
          setSubmissionError("Please check your message and try again.");
        }
      } else if (error instanceof ApiError && error.status === 429) {
        setSubmissionError("Too many messages have been sent. Please try again later.");
      } else {
        setSubmissionError("Your message could not be sent right now. Please try again.");
      }
    } finally {
      setIsPending(false);
    }
  }

  if (isSubmitted) {
    return (
      <div className="contact-success" role="status">
        <h2>Message received</h2>
        <p>Thank you for getting in touch.</p>
      </div>
    );
  }

  return (
    <form
      aria-label="Send a message"
      className="contact-form"
      onSubmit={submit}
    >
      {submissionError ? (
        <p className="contact-form__notice" role="alert">
          {submissionError}
        </p>
      ) : null}

      <div className="contact-form__field">
        <label htmlFor="contact-name">{fieldLabels.name}</label>
        <input
          autoComplete="name"
          id="contact-name"
          maxLength={120}
          minLength={2}
          name="name"
          onChange={(event) => updateField("name", event.target.value)}
          required
          aria-describedby={fieldErrors.name ? "name-error" : undefined}
          aria-invalid={fieldErrors.name ? true : undefined}
          value={values.name}
        />
        {fieldErrors.name ? (
          <p className="contact-form__error" id="name-error">
            {fieldErrors.name}
          </p>
        ) : null}
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-email">{fieldLabels.email}</label>
        <input
          autoComplete="email"
          id="contact-email"
          maxLength={254}
          name="email"
          onChange={(event) => updateField("email", event.target.value)}
          required
          type="email"
          aria-describedby={fieldErrors.email ? "email-error" : undefined}
          aria-invalid={fieldErrors.email ? true : undefined}
          value={values.email}
        />
        {fieldErrors.email ? (
          <p className="contact-form__error" id="email-error">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-subject">{fieldLabels.subject}</label>
        <input
          id="contact-subject"
          maxLength={160}
          minLength={3}
          name="subject"
          onChange={(event) => updateField("subject", event.target.value)}
          required
          aria-describedby={fieldErrors.subject ? "subject-error" : undefined}
          aria-invalid={fieldErrors.subject ? true : undefined}
          value={values.subject}
        />
        {fieldErrors.subject ? (
          <p className="contact-form__error" id="subject-error">
            {fieldErrors.subject}
          </p>
        ) : null}
      </div>

      <div className="contact-form__field">
        <label htmlFor="contact-message">{fieldLabels.message}</label>
        <textarea
          id="contact-message"
          maxLength={4000}
          minLength={20}
          name="message"
          onChange={(event) => updateField("message", event.target.value)}
          required
          rows={6}
          aria-describedby={fieldErrors.message ? "message-error" : undefined}
          aria-invalid={fieldErrors.message ? true : undefined}
          value={values.message}
        />
        {fieldErrors.message ? (
          <p className="contact-form__error" id="message-error">
            {fieldErrors.message}
          </p>
        ) : null}
      </div>

      <div aria-hidden="true" className="contact-form__honeypot">
        <label htmlFor="contact-website">Website</label>
        <input
          autoComplete="off"
          id="contact-website"
          name="website"
          onChange={(event) => updateField("website", event.target.value)}
          tabIndex={-1}
          value={values.website}
        />
      </div>

      <button className="contact-form__submit" disabled={isPending} type="submit">
        {isPending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
