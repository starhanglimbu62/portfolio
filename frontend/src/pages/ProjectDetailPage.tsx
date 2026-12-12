import type { ReactNode } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { useApi } from "../hooks/useApi";
import { useSeo } from "../hooks/useSeo";
import { ApiError } from "../lib/api";
import type { PaginatedResponse, ProjectDetail, ProjectSummary } from "../types/api";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";

function ContentSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="project-detail__section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function ProjectDetailPage() {
  const { slug } = useParams();
  const { pathname } = useLocation();
  const project = useApi<ProjectDetail>(slug ? `/api/projects/${encodeURIComponent(slug)}/` : null);
  const projectIndex = useApi<PaginatedResponse<ProjectSummary>>("/api/projects/?page_size=24");

  useSeo({
    title: project.data ? `${project.data.title} | Star Hang Limbu` : "Project | Star Hang Limbu",
    description: project.data?.summary || "Project details from Star Hang Limbu's portfolio.",
    canonical: pathname,
    image: project.data?.cover_image ?? undefined,
  });

  if (project.isLoading) {
    return (
      <main className="project-detail-page" id="main" tabIndex={-1}>
        <LoadingState label="Loading project" />
      </main>
    );
  }

  if (project.error) {
    if (project.error instanceof ApiError && project.error.status === 404) {
      return (
        <main className="project-detail-page" id="main" tabIndex={-1}>
          <p className="eyebrow">404</p>
          <h1 tabIndex={-1}>Project not found</h1>
          <EmptyState
            message={project.error.message}
            title="This project is unavailable"
          />
          <Link className="text-link" to="/projects">
            Browse projects
          </Link>
        </main>
      );
    }

    return (
      <main className="project-detail-page" id="main" tabIndex={-1}>
        <h1 tabIndex={-1}>Project</h1>
        <ErrorState message="Project details could not be loaded." onRetry={project.retry} />
      </main>
    );
  }

  const data = project.data;
  if (!data) {
    return (
      <main className="project-detail-page" id="main" tabIndex={-1}>
        <h1 tabIndex={-1}>Project</h1>
        <EmptyState message="Project details are not available." title="Project unavailable" />
      </main>
    );
  }

  const orderedProjects = projectIndex.data?.results ?? [];
  const currentIndex = orderedProjects.findIndex((item) => item.slug === data.slug);
  const previousProject = currentIndex > 0 ? orderedProjects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < orderedProjects.length - 1
      ? orderedProjects[currentIndex + 1]
      : null;

  return (
    <main className="project-detail-page" id="main" tabIndex={-1}>
      <header className="project-detail__header">
        <p className="eyebrow">
          {data.category.name} <span aria-hidden="true">·</span> {data.year}
        </p>
        <h1 tabIndex={-1}>{data.title}</h1>
        {data.tagline ? <p className="project-detail__tagline">{data.tagline}</p> : null}
        <div className="project-detail__stack">
          {data.tech_stack.map((technology) => <span key={technology}>{technology}</span>)}
        </div>
        {data.repo_url || data.live_url ? (
          <div className="project-detail__actions">
            {data.repo_url ? (
              <a href={data.repo_url} rel="noreferrer" target="_blank">
                View repository <ArrowUpRight />
              </a>
            ) : null}
            {data.live_url ? (
              <a href={data.live_url} rel="noreferrer" target="_blank">
                View live site <ArrowUpRight />
              </a>
            ) : null}
          </div>
        ) : null}
      </header>

      {data.cover_image ? (
        <img
          alt=""
          className="project-detail__cover"
          src={data.cover_image}
        />
      ) : null}

      <div className="project-detail__content">
        {data.summary ? (
          <ContentSection title="Overview">
            <p>{data.summary}</p>
          </ContentSection>
        ) : null}
        {data.problem ? (
          <ContentSection title="Problem">
            <p>{data.problem}</p>
          </ContentSection>
        ) : null}
        {data.contribution ? (
          <ContentSection title="Contribution">
            <p>{data.contribution}</p>
          </ContentSection>
        ) : null}
        {data.features.length ? (
          <ContentSection title="Features">
            <ul>
              {data.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
          </ContentSection>
        ) : null}
        {data.architecture ? (
          <ContentSection title="Architecture">
            <p>{data.architecture}</p>
          </ContentSection>
        ) : null}
        {data.images.length ? (
          <ContentSection title="Gallery">
            <div className="project-gallery">
              {data.images.map((image) => (
                <figure key={image.image}>
                  <img alt={image.alt_text} loading="lazy" src={image.image} />
                  {image.caption ? <figcaption>{image.caption}</figcaption> : null}
                </figure>
              ))}
            </div>
          </ContentSection>
        ) : null}
      </div>

      <Link className="text-link project-detail__back" to="/projects">
        Back to all projects
      </Link>
      {previousProject || nextProject ? (
        <nav aria-label="Adjacent projects" className="project-detail__navigation">
          {previousProject ? (
            <Link
              aria-label={`Previous project: ${previousProject.title}`}
              to={`/projects/${previousProject.slug}`}
            >
              <span className="eyebrow">Previous project</span>
              <span>{previousProject.title}</span>
            </Link>
          ) : <span />}
          {nextProject ? (
            <Link
              aria-label={`Next project: ${nextProject.title}`}
              to={`/projects/${nextProject.slug}`}
            >
              <span className="eyebrow">Next project</span>
              <span>{nextProject.title}</span>
            </Link>
          ) : <span />}
        </nav>
      ) : null}
    </main>
  );
}
