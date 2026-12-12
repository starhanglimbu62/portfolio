import type { CVDocument } from "../types/api";
import { PdfDialog } from "./PdfDialog";

function formatUpdatedDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

export function CvCard({ cv }: { cv: CVDocument }) {
  const downloadUrl = `/api/cvs/${encodeURIComponent(cv.slug)}/download/`;

  return (
    <article className="cv-card">
      <p className="eyebrow">{cv.target_role}</p>
      <h2>{cv.title}</h2>
      {cv.description ? <p className="cv-card__description">{cv.description}</p> : null}
      <p className="cv-card__meta">
        Version {cv.version}
        <span>
          Updated <time dateTime={cv.updated_at}>{formatUpdatedDate(cv.updated_at)}</time>
        </span>
      </p>
      {cv.file ? (
        <div className="cv-card__actions">
          <PdfDialog
            downloadLabel="Download PDF"
            downloadUrl={downloadUrl}
            fileType="pdf"
            fileUrl={cv.file}
            title={cv.title}
            triggerLabel={`Preview ${cv.title}`}
          />
          <a className="primary-link" download href={downloadUrl}>
            Download CV
          </a>
        </div>
      ) : null}
    </article>
  );
}
