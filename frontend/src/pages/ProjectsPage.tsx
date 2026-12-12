import { Link, useSearchParams } from "react-router-dom";

import { CategoryFilter } from "../components/CategoryFilter";
import { EmptyState } from "../components/EmptyState";
import { ErrorState } from "../components/ErrorState";
import { LoadingState } from "../components/LoadingState";
import { ProjectCard } from "../components/ProjectCard";
import { useApi } from "../hooks/useApi";
import { useSeo } from "../hooks/useSeo";
import type { PaginatedResponse, ProjectCategory, ProjectSummary } from "../types/api";

function requestedPage(value: string | null): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function ProjectsPage() {
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get("category");
  const page = requestedPage(searchParams.get("page"));
  const query = new URLSearchParams();
  if (activeCategory) {
    query.set("category", activeCategory);
  }
  query.set("page", String(page));

  useSeo({
    title: "Work | Star Hang Limbu",
    description: "Selected project work by Star Hang Limbu.",
    canonical: `/projects${activeCategory ? `?category=${encodeURIComponent(activeCategory)}` : ""}`,
  });

  const categories = useApi<ProjectCategory[]>("/api/project-categories/");
  const projects = useApi<PaginatedResponse<ProjectSummary>>(`/api/projects/?${query.toString()}`);

  return (
    <main className="projects-page" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Selected work</p>
        <h1 tabIndex={-1}>Projects</h1>
      </header>

      {categories.error ? (
        <ErrorState message="Project categories could not be loaded." onRetry={categories.retry} />
      ) : categories.isLoading ? (
        <LoadingState label="Loading project categories" />
      ) : (
        <CategoryFilter activeCategory={activeCategory} categories={categories.data ?? []} />
      )}

      {projects.isLoading ? (
        <LoadingState label="Loading projects" />
      ) : projects.error ? (
        <ErrorState message="Projects could not be loaded." onRetry={projects.retry} />
      ) : projects.data?.results.length ? (
        <>
          <div className="project-card-grid">
            {projects.data.results.map((project) => (
              <ProjectCard key={project.slug} project={project} />
            ))}
          </div>
          {projects.data.previous || projects.data.next ? (
            <nav aria-label="Project pages" className="project-pagination">
              {projects.data.previous ? (
                <Link
                  aria-label="Previous page"
                  className="project-pagination__link"
                  to={`/projects?${new URLSearchParams({
                    ...(activeCategory ? { category: activeCategory } : {}),
                    page: String(Math.max(1, page - 1)),
                  }).toString()}`}
                >
                  Previous
                </Link>
              ) : <span />}
              <span aria-current="page" className="project-pagination__current">
                Page {page}
              </span>
              {projects.data.next ? (
                <Link
                  aria-label="Next page"
                  className="project-pagination__link"
                  to={`/projects?${new URLSearchParams({
                    ...(activeCategory ? { category: activeCategory } : {}),
                    page: String(page + 1),
                  }).toString()}`}
                >
                  Next
                </Link>
              ) : <span />}
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          message={
            activeCategory
              ? "No projects are available in this category."
              : "Projects will appear here when they are available."
          }
          title="No projects found"
        />
      )}
    </main>
  );
}
