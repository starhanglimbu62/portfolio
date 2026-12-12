import { CertificateCard } from "../components/CertificateCard";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { useApi } from "../hooks/useApi";
import { useSeo } from "../hooks/useSeo";
import type { Certification } from "../types/api";

export function CertificationsPage() {
  useSeo({
    title: "Certifications | Star Hang Limbu",
    description: "Certifications held by Star Hang Limbu.",
    canonical: "/certifications",
  });
  const certifications = useApi<Certification[]>("/api/certifications/");

  return (
    <main className="certifications-page page-section" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Credentials</p>
        <h1 tabIndex={-1}>Certifications</h1>
      </header>
      {certifications.isLoading ? <LoadingState label="Loading certifications" /> : null}
      {certifications.error ? (
        <ErrorState
          message="Certifications could not be loaded."
          onRetry={certifications.retry}
        />
      ) : null}
      {certifications.data ? (
        certifications.data.length ? (
          <div className="certificate-list">
            {certifications.data.map((certificate) => (
              <CertificateCard certificate={certificate} key={`${certificate.issuer}-${certificate.title}`} />
            ))}
          </div>
        ) : (
          <EmptyState
            message="Verified certifications will appear here when they are available."
            title="No certifications yet"
          />
        )
      ) : null}
    </main>
  );
}
