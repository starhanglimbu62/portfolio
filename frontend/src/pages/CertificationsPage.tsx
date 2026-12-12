import { CertificateCard } from "../components/CertificateCard";
import { EmptyState } from "../components/EmptyState";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";

export function CertificationsPage() {
  useSeo({
    title: "Certifications | Star Hang Limbu",
    description: "Certifications held by Star Hang Limbu.",
    canonical: "/certifications",
  });

  return (
    <main className="certifications-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Credentials</p>
        <h1 tabIndex={-1}>Certifications</h1>
      </header>
      {portfolio.certifications.length ? (
        <div className="certificate-list">
          {portfolio.certifications.map((certificate) => (
            <CertificateCard
              certificate={certificate}
              key={`${certificate.issuer}-${certificate.title}`}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          message="Verified certifications will appear here when they are available."
          title="No certifications yet"
        />
      )}
    </main>
  );
}
