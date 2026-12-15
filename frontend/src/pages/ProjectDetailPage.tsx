import type { ReactNode } from "react";
import { Link, useLocation, useParams } from "react-router-dom";

import { EmptyState } from "../components/EmptyState";
import { ArrowUpRight } from "../components/icons/ArrowUpRight";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";
import { findProject } from "../lib/projects";

function ContentSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="project-detail__section">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function ProjectDetailPage() {
  const { slug = "" } = useParams();
  const { pathname } = useLocation();
  const project = findProject(portfolio.projects, slug);

  useSeo({
    title: project ? `${project.title} | Star Hang Limbu` : "Project | Star Hang Limbu",
    description:
      project?.summary ||
      "Project details from Star Hang Limbu's software engineering portfolio.",
    canonical: pathname,
    image: project?.cover_image ?? undefined,
  });

  if (!project) {
    return (
      <main className="project-detail-page" id="main" tabIndex={-1}>
        <p className="eyebrow">404</p>
        <h1 tabIndex={-1}>Project not found</h1>
        <EmptyState
          message="This project is not available in the local portfolio."
          title="This project is unavailable"
        />
        <Link className="text-link" to="/projects">
          Browse projects
        </Link>
      </main>
    );
  }

  const currentIndex = portfolio.projects.findIndex((item) => item.slug === project.slug);
  const previousProject = currentIndex > 0 ? portfolio.projects[currentIndex - 1] : null;
  const nextProject =
    currentIndex >= 0 && currentIndex < portfolio.projects.length - 1
      ? portfolio.projects[currentIndex + 1]
      : null;

  return (
    <main className="project-detail-page" id="main" tabIndex={-1}>
      <header className="project-detail__header">
        <p className="eyebrow">
          {project.category.name} <span aria-hidden="true">·</span> {project.year}
        </p>
        <h1 tabIndex={-1}>{project.title}</h1>
        {project.tagline ? <p className="project-detail__tagline">{project.tagline}</p> : null}
        <div className="project-detail__stack">
          {project.tech_stack.map((technology) => <span key={technology}>{technology}</span>)}
        </div>
        {project.repo_url || project.live_url ? (
          <div className="project-detail__actions">
            {project.repo_url ? (
              <a href={project.repo_url} rel="noreferrer" target="_blank">
                View repository <ArrowUpRight />
              </a>
            ) : null}
            {project.live_url ? (
              <a href={project.live_url} rel="noreferrer" target="_blank">
                View live site <ArrowUpRight />
              </a>
            ) : null}
          </div>
        ) : null}
      </header>

      {project.cover_image ? (
        <img alt="" className="project-detail__cover" src={project.cover_image} />
      ) : null}

      <div className="project-detail__content">
        {project.summary ? (
          <ContentSection title="Overview">
            <p>{project.summary}</p>
          </ContentSection>
        ) : null}
        {project.problem ? (
          <ContentSection title="Problem">
            <p>{project.problem}</p>
          </ContentSection>
        ) : null}
        {project.objective ? (
          <ContentSection title="Objective">
            <p>{project.objective}</p>
          </ContentSection>
        ) : null}
        {project.contribution ? (
          <ContentSection title="My role">
            <p>{project.contribution}</p>
          </ContentSection>
        ) : null}
        {project.features.length ? (
          <ContentSection title="Key details">
            <ul>
              {project.features.map((feature) => <li key={feature}>{feature}</li>)}
            </ul>
          </ContentSection>
        ) : null}
        {project.architecture ? (
          <ContentSection title="Architecture / technical notes">
            <p>{project.architecture}</p>
          </ContentSection>
        ) : null}
        {project.challenges.length ? (
          <ContentSection title="Challenges">
            <ul>
              {project.challenges.map((challenge) => <li key={challenge}>{challenge}</li>)}
            </ul>
          </ContentSection>
        ) : null}
        {project.decisions.length ? (
          <ContentSection title="Engineering decisions">
            <ul>
              {project.decisions.map((decision) => <li key={decision}>{decision}</li>)}
            </ul>
          </ContentSection>
        ) : null}
        {project.status ? (
          <ContentSection title="Status">
            <p>{project.status}</p>
          </ContentSection>
        ) : null}
        {project.images.length ? (
          <ContentSection title="Screens">
            <div className="project-gallery">
              {project.images.map((image) => (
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
