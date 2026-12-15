import { Link } from "react-router-dom";

import type { ProjectSummary } from "../types/content";
import { ArrowUpRight } from "./icons/ArrowUpRight";

export function ProjectCard({ project, index }: { project: ProjectSummary; index?: number }) {
  const stack = project.tech_stack.slice(0, 4);

  return (
    <Link className="project-card" to={`/projects/${project.slug}`}>
      {project.cover_image ? (
        <img alt="" className="project-card__cover" loading="lazy" src={project.cover_image} />
      ) : (
        <span
          aria-hidden="true"
          className="project-card__cover project-card__cover--empty"
          data-index={typeof index === "number" ? String(index + 1).padStart(2, "0") : undefined}
        />
      )}
      <span className="project-card__details">
        <span className="project-card__main">
          <span className="project-card__title">
            {project.title}
            {project.live_url ? <span className="project-card__live">Live</span> : null}
          </span>
          {project.tagline ? <span className="project-card__tagline">{project.tagline}</span> : null}
          {project.summary ? <span className="project-card__summary">{project.summary}</span> : null}
          {stack.length ? <span className="project-card__stack">{stack.join(" · ")}</span> : null}
        </span>
        <span className="project-card__meta">
          <span>{project.category.name}</span>
          <span>{project.year}</span>
          <ArrowUpRight />
        </span>
      </span>
    </Link>
  );
}
