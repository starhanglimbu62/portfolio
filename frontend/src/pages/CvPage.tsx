import { CvCard } from "../components/CvCard";
import { EmptyState } from "../components/EmptyState";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

export function CvPage() {
  useSeo({
    title: "CV | Star Hang Limbu",
    description: "Curriculum vitae documents for Star Hang Limbu.",
    canonical: "/cv",
  });

  return (
    <main className="cv-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Curriculum vitae</p>
        <h1 tabIndex={-1}>CV</h1>
        <p className="page-intro">
          A downloadable copy of my CV, with a preview for quick review.
        </p>
      </header>
      {portfolio.cvs.length ? (
        <div className="cv-card-grid">
          {portfolio.cvs.map((cv) => <CvCard cv={cv} key={cv.slug} />)}
        </div>
      ) : (
        <EmptyState
          message="CV documents will appear here when they are available."
          title="No CVs yet"
        />
      )}
    </main>
  );
}
