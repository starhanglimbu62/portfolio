import type { CVDocument } from "../types/content";
import { PdfDialog } from "./PdfDialog";

function formatUpdatedDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(date);
}

export function CvCard({ cv }: { cv: CVDocument }) {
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
            downloadUrl={cv.file}
            fileType="pdf"
            fileUrl={cv.file}
            title={cv.title}
            triggerLabel={`Preview ${cv.title}`}
          />
          <a className="primary-link" download href={cv.file}>
            Download CV
          </a>
        </div>
      ) : null}
    </article>
  );
}
