import { CvCard } from "../components/CvCard";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { useApi } from "../hooks/useApi";
import { useSeo } from "../hooks/useSeo";
import type { CVDocument } from "../types/api";

export function CvPage() {
  useSeo({
    title: "CV | Star Hang Limbu",
    description: "Curriculum vitae documents for Star Hang Limbu.",
    canonical: "/cv",
  });
  const cvs = useApi<CVDocument[]>("/api/cvs/");

  return (
    <main className="cv-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Curriculum vitae</p>
        <h1 tabIndex={-1}>CV</h1>
      </header>
      {cvs.isLoading ? <LoadingState label="Loading CVs" /> : null}
      {cvs.error ? <ErrorState message="CVs could not be loaded." onRetry={cvs.retry} /> : null}
      {cvs.data ? (
        cvs.data.length ? (
          <div className="cv-card-grid">
            {cvs.data.map((cv) => (
              <CvCard cv={cv} key={cv.slug} />
            ))}
          </div>
        ) : (
          <EmptyState message="CV documents will appear here when they are available." title="No CVs yet" />
        )
      ) : null}
    </main>
  );
}
