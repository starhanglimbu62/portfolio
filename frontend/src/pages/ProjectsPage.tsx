import { Link, useSearchParams } from "react-router-dom";

import { CategoryFilter } from "../components/CategoryFilter";
import { EmptyState } from "../components/EmptyState";
import { ProjectCard } from "../components/ProjectCard";
import { portfolio } from "../data/portfolio";
import { useSeo } from "../hooks/useSeo";
import { getProjectPage } from "../lib/projects";

function requestedPage(value: string | null): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export function ProjectsPage() {
  const [searchParams] = useSearchParams();
  const activeCategory = searchParams.get("category");
  const projectPage = getProjectPage(
    portfolio.projects,
    activeCategory,
    requestedPage(searchParams.get("page")),
  );

  useSeo({
    title: "Projects | Star Hang Limbu",
    description:
      "Software engineering projects by Star Hang Limbu, including backend APIs, full-stack applications, and applied AI systems.",
    canonical: `/projects${activeCategory ? `?category=${encodeURIComponent(activeCategory)}` : ""}`,
  });

  function pageUrl(page: number) {
    const params = new URLSearchParams();
    if (activeCategory) params.set("category", activeCategory);
    params.set("page", String(page));
    return `/projects?${params.toString()}`;
  }

  return (
    <main className="projects-page" id="main" tabIndex={-1}>
      <header className="page-title">
        <p className="eyebrow">Selected work</p>
        <h1 tabIndex={-1}>Projects</h1>
        <p className="page-intro">
          A selection of backend, full-stack, and applied AI projects. Each entry documents the problem, my contribution, architecture, and key technical decisions.
        </p>
      </header>

      <CategoryFilter
        activeCategory={activeCategory}
        categories={portfolio.projectCategories}
      />

      {projectPage.items.length ? (
        <>
          <div className="project-card-grid">
            {projectPage.items.map((project, index) => (
              <ProjectCard key={project.slug} project={project} index={index} />
            ))}
          </div>
          {projectPage.pageCount > 1 ? (
            <nav aria-label="Project pages" className="project-pagination">
              {projectPage.hasPrevious ? (
                <Link
                  aria-label="Previous page"
                  className="project-pagination__link"
                  to={pageUrl(projectPage.page - 1)}
                >
                  Previous
                </Link>
              ) : <span />}
              <span aria-current="page" className="project-pagination__current">
                Page {projectPage.page} of {projectPage.pageCount}
              </span>
              {projectPage.hasNext ? (
                <Link
                  aria-label="Next page"
                  className="project-pagination__link"
                  to={pageUrl(projectPage.page + 1)}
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
