import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

import App from "../App";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function jsonResponse(payload: unknown, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

const projectSummary = {
  slug: "verified-project",
  title: "Verified Project",
  tagline: "A verified project tagline",
  category: { name: "Backend", slug: "backend" },
  tech_stack: ["Django", "PostgreSQL"],
  year: 2026,
  cover_image: "https://example.com/verified-project.webp",
  is_featured: false,
};

const projectDetail = {
  ...projectSummary,
  summary: "A verified overview.",
  problem: "A verified problem.",
  contribution: "A verified contribution.",
  features: ["Verified feature one", "Verified feature two"],
  architecture: "A verified architecture.",
  repo_url: "https://github.com/example/verified-project",
  live_url: "https://verified-project.example.com",
  images: [
    {
      image: "https://example.com/gallery.webp",
      alt_text: "Verified gallery image",
      caption: "Verified gallery caption",
    },
  ],
  updated_at: "2026-12-11T10:00:00+05:45",
};

function mockSharedEndpoints() {
  return (path: string) => {
    if (path === "/api/profile/") {
      return jsonResponse({ detail: "Profile is not configured." }, 404);
    }
    if (path === "/api/social-links/") {
      return jsonResponse([]);
    }
    if (path === "/api/projects/?page_size=24") {
      return jsonResponse({ count: 0, next: null, previous: null, results: [] });
    }
    throw new Error(`Unexpected request: ${path}`);
  };
}

describe("project routes", () => {
  it("moves focus to the projects heading when category or page query params change", async () => {
    const shared = mockSharedEndpoints();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/project-categories/") {
          return jsonResponse([
            { name: "Backend", slug: "backend" },
            { name: "AI / ML", slug: "ai-ml" },
          ]);
        }
        if (path === "/api/projects/?category=backend&page=1") {
          return jsonResponse({
            count: 2,
            next: "https://example.com/api/projects/?category=backend&page=2",
            previous: null,
            results: [projectSummary],
          });
        }
        if (path === "/api/projects/?category=backend&page=2") {
          return jsonResponse({
            count: 2,
            next: null,
            previous: "https://example.com/api/projects/?category=backend&page=1",
            results: [projectSummary],
          });
        }
        if (path === "/api/projects/?category=ai-ml&page=1") {
          return jsonResponse({ count: 0, next: null, previous: null, results: [] });
        }
        return shared(path);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/projects?category=backend&page=1"]}>
        <App />
      </MemoryRouter>,
    );

    const heading = await screen.findByRole("heading", { name: "Projects" });
    const nextPage = await screen.findByRole("link", { name: "Next page" });
    nextPage.focus();
    nextPage.click();

    await waitFor(() => expect(document.activeElement).toBe(heading));

    const categoryFilter = screen.getByRole("link", { name: "AI / ML" });
    categoryFilter.focus();
    categoryFilter.click();
    await waitFor(() => expect(document.activeElement).toBe(heading));
  });

  it("renders category filters and pagination links without dropping the active filter", async () => {
    const shared = mockSharedEndpoints();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/project-categories/") {
          return jsonResponse([
            { name: "Backend", slug: "backend" },
            { name: "AI / ML", slug: "ai-ml" },
          ]);
        }
        if (path === "/api/projects/?category=backend&page=1") {
          return jsonResponse({
            count: 10,
            next: "https://example.com/api/projects/?category=backend&page=2",
            previous: null,
            results: [projectSummary],
          });
        }
        return shared(path);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/projects?category=backend&page=1"]}>
        <App />
      </MemoryRouter>,
    );

    const projectLink = await screen.findByRole("link", { name: /Verified Project/i });
    expect(projectLink.getAttribute("href")).toBe("/projects/verified-project");

    const aiFilter = screen.getByRole("link", { name: "AI / ML" });
    expect(aiFilter.getAttribute("href")).toBe("/projects?category=ai-ml&page=1");
    expect(screen.getByRole("link", { name: "Next page" }).getAttribute("href")).toBe(
      "/projects?category=backend&page=2",
    );
    expect(within(projectLink).getByText("Backend")).toBeTruthy();
  });

  it("shows an empty state for an unknown category instead of unfiltered projects", async () => {
    const shared = mockSharedEndpoints();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/project-categories/") {
          return jsonResponse([{ name: "Backend", slug: "backend" }]);
        }
        if (path === "/api/projects/?category=not-a-category&page=1") {
          return jsonResponse({ count: 0, next: null, previous: null, results: [] });
        }
        return shared(path);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/projects?category=not-a-category"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "No projects found" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /Verified Project/i })).toBeNull();
  });

  it("renders project content sections and real repository and live links", async () => {
    const shared = mockSharedEndpoints();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/projects/verified-project/") {
          return jsonResponse(projectDetail);
        }
        return shared(path);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/projects/verified-project"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Verified Project", level: 1 })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Overview" })).toBeTruthy();
    expect(screen.getByText("A verified overview.")).toBeTruthy();
    expect(screen.getByText("A verified problem.")).toBeTruthy();
    expect(screen.getByText("A verified contribution.")).toBeTruthy();
    expect(screen.getByText("Verified feature one")).toBeTruthy();
    expect(screen.getByText("A verified architecture.")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Verified gallery image" }).getAttribute("src")).toBe(
      "https://example.com/gallery.webp",
    );
    expect(screen.getByRole("link", { name: "View repository" }).getAttribute("href")).toBe(
      "https://github.com/example/verified-project",
    );
    expect(screen.getByRole("link", { name: "View live site" }).getAttribute("href")).toBe(
      "https://verified-project.example.com",
    );
  });

  it("links to adjacent projects in the API's published list order", async () => {
    const shared = mockSharedEndpoints();
    const previousProject = { ...projectSummary, slug: "previous-project", title: "Previous Project" };
    const nextProject = { ...projectSummary, slug: "next-project", title: "Next Project" };
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/projects/verified-project/") {
          return jsonResponse(projectDetail);
        }
        if (path === "/api/projects/?page_size=24") {
          return jsonResponse({
            count: 3,
            next: null,
            previous: null,
            results: [previousProject, projectSummary, nextProject],
          });
        }
        return shared(path);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/projects/verified-project"]}>
        <App />
      </MemoryRouter>,
    );

    expect(
      (await screen.findByRole("link", { name: "Previous project: Previous Project" })).getAttribute(
        "href",
      ),
    ).toBe("/projects/previous-project");
    expect(screen.getByRole("link", { name: "Next project: Next Project" }).getAttribute("href")).toBe(
      "/projects/next-project",
    );
  });

  it("does not render repository or live actions when the API URLs are absent", async () => {
    const shared = mockSharedEndpoints();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/projects/verified-project/") {
          return jsonResponse({ ...projectDetail, repo_url: null, live_url: null });
        }
        return shared(path);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/projects/verified-project"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Verified Project", level: 1 })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "View repository" })).toBeNull();
    expect(screen.queryByRole("link", { name: "View live site" })).toBeNull();
  });

  it("renders the JSON detail for an unknown project slug", async () => {
    const shared = mockSharedEndpoints();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/projects/missing-project/") {
          return jsonResponse({ detail: "No Project matches the given query." }, 404);
        }
        return shared(path);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/projects/missing-project"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Project not found" })).toBeTruthy();
    expect(screen.getByText("No Project matches the given query.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Browse projects" }).getAttribute("href")).toBe(
      "/projects",
    );
  });
});
