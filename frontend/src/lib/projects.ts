import type { ProjectDetail } from "../types/content";

export interface ProjectPage {
  items: ProjectDetail[];
  page: number;
  pageCount: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export function filterProjects(
  projects: ProjectDetail[],
  category: string | null,
): ProjectDetail[] {
  return category === null
    ? projects
    : projects.filter((project) => project.category.slug === category);
}

export function getProjectPage(
  projects: ProjectDetail[],
  category: string | null,
  requestedPage: number,
  pageSize = 9,
): ProjectPage {
  const filteredProjects = filterProjects(projects, category);
  const safePageSize = Number.isInteger(pageSize) && pageSize > 0 ? pageSize : 9;
  const pageCount = Math.ceil(filteredProjects.length / safePageSize);
  const normalizedRequestedPage =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const page = pageCount === 0 ? 1 : Math.min(normalizedRequestedPage, pageCount);
  const start = (page - 1) * safePageSize;

  return {
    items: filteredProjects.slice(start, start + safePageSize),
    page,
    pageCount,
    hasPrevious: page > 1,
    hasNext: pageCount > page,
  };
}

export function findProject(
  projects: ProjectDetail[],
  slug: string,
): ProjectDetail | undefined {
  return projects.find((project) => project.slug === slug);
}
