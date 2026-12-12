import type { Certification } from "../types/content";
import { PdfDialog } from "./PdfDialog";

const today = new Date();
const todayDate = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

function formatDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(date);
}

export function CertificateCard({ certificate }: { certificate: Certification }) {
  const hasFile = Boolean(certificate.file && certificate.file_type);
  const expired = certificate.expiry_date !== null && certificate.expiry_date < todayDate;

  return (
    <article className="certificate-card">
      <div className="certificate-card__details">
        <p className="eyebrow">{certificate.issuer}</p>
        <h2>{certificate.title}</h2>
        <p className="certificate-card__dates">
          <span>
            Issued <time dateTime={certificate.issue_date}>{formatDate(certificate.issue_date)}</time>
          </span>
          {certificate.expiry_date ? (
            <span>
              {expired ? "Expired" : "Expires"}{" "}
              <time dateTime={certificate.expiry_date}>{formatDate(certificate.expiry_date)}</time>
            </span>
          ) : null}
        </p>
      </div>
      {certificate.credential_url || hasFile ? (
        <div className="certificate-card__actions">
          {certificate.credential_url ? (
            <a href={certificate.credential_url} rel="noreferrer" target="_blank">
              Verify credential
            </a>
          ) : null}
          {hasFile && certificate.file && certificate.file_type ? (
            <PdfDialog
              downloadLabel="Download certificate"
              downloadUrl={certificate.file}
              fileType={certificate.file_type}
              fileUrl={certificate.file}
              title={certificate.title}
              triggerLabel="View certificate"
            />
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
