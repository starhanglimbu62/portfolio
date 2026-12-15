import { describe, expect, it } from "vitest";

import type { ProjectDetail } from "../types/content";
import { filterProjects, findProject, getProjectPage } from "./projects";

function project(slug: string, category = "backend"): ProjectDetail {
  return {
    slug,
    title: slug,
    tagline: "",
    category: { name: category, slug: category },
    tech_stack: [],
    year: 2026,
    cover_image: null,
    is_featured: false,
    summary: "",
    problem: "",
    objective: "",
    contribution: "",
    features: [],
    architecture: "",
    challenges: [],
    decisions: [],
    status: "Source repository available.",
    repo_url: null,
    live_url: null,
    images: [],
    updated_at: "",
  };
}

describe("local project data helpers", () => {
  const projects = [
    project("first"),
    project("second"),
    project("third", "frontend"),
  ];

  it("filters by category and returns no projects for an unknown category", () => {
    expect(filterProjects(projects, "backend").map(({ slug }) => slug)).toEqual([
      "first",
      "second",
    ]);
    expect(filterProjects(projects, "unknown")).toEqual([]);
    expect(filterProjects(projects, "")).toEqual([]);
    expect(filterProjects([], null)).toEqual([]);
  });

  it("normalizes invalid pages and clamps pages beyond the result range", () => {
    expect(getProjectPage(projects, null, 0, 2)).toMatchObject({
      items: [projects[0], projects[1]],
      page: 1,
      pageCount: 2,
      hasPrevious: false,
      hasNext: true,
    });
    expect(getProjectPage(projects, null, 2, 2)).toMatchObject({
      items: [projects[2]],
      page: 2,
      pageCount: 2,
      hasPrevious: true,
      hasNext: false,
    });
    expect(getProjectPage(projects, null, 99, 2).page).toBe(2);
    expect(getProjectPage([], null, 9)).toMatchObject({
      items: [],
      page: 1,
      pageCount: 0,
      hasPrevious: false,
      hasNext: false,
    });
  });

  it("looks up projects by slug and returns undefined for unknown slugs", () => {
    expect(findProject(projects, "second")).toBe(projects[1]);
    expect(findProject(projects, "missing")).toBeUndefined();
  });
});
