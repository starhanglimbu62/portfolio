import { Link } from "react-router-dom";

import type { ProjectSummary } from "../types/content";
import { ArrowUpRight } from "./icons/ArrowUpRight";

export function ProjectIndex({
  projects,
  showEmpty = true,
}: {
  projects: ProjectSummary[];
  showEmpty?: boolean;
}) {
  if (!projects.length) {
    return showEmpty ? (
      <section className="content-state content-state--empty">
        <h2>No projects yet</h2>
        <p>Selected work will appear here when projects are available.</p>
      </section>
    ) : null;
  }

  return (
    <div className="project-index">
      {projects.map((project, index) => (
        <Link
          aria-label={`${project.title}, ${project.category.name}, ${project.year}`}
          className="project-index__row"
          key={project.slug}
          to={`/projects/${project.slug}`}
        >
          <span className="project-index__number">{String(index + 1).padStart(2, "0")}</span>
          <span className="project-index__title">{project.title}</span>
          <span className="project-index__category">{project.category.name}</span>
          <span className="project-index__year">{project.year}</span>
          <ArrowUpRight />
        </Link>
      ))}
    </div>
  );
}
