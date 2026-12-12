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
  const previewImage = certificate.image;
  const downloadFile = certificate.file;
  const expired = certificate.expiry_date !== null && certificate.expiry_date < todayDate;

  return (
    <article className="certificate-card">
      {previewImage ? (
        <img
          alt={`${certificate.title} certificate`}
          className="certificate-card__image"
          loading="lazy"
          src={previewImage}
        />
      ) : null}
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
      {certificate.credential_url || previewImage || downloadFile ? (
        <div className="certificate-card__actions">
          {certificate.credential_url ? (
            <a href={certificate.credential_url} rel="noreferrer" target="_blank">
              Verify credential
            </a>
          ) : null}
          {previewImage ? (
            <PdfDialog
              downloadLabel="Download certificate"
              downloadUrl={downloadFile ?? previewImage}
              fileType="image"
              fileUrl={previewImage}
              title={certificate.title}
              triggerLabel="View certificate"
            />
          ) : downloadFile && certificate.file_type ? (
            <PdfDialog
              downloadLabel="Download certificate"
              downloadUrl={downloadFile}
              fileType={certificate.file_type}
              fileUrl={downloadFile}
              title={certificate.title}
              triggerLabel="View certificate"
            />
          ) : null}
          {downloadFile && previewImage ? (
            <a download href={downloadFile}>
              Download PDF
            </a>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
