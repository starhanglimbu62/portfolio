import { cleanup, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import App from "../App";
import { ProjectIndex } from "../components/ProjectIndex";
import { Timeline } from "../components/Timeline";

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

function profileResponse() {
  return jsonResponse({
    full_name: "Verified Full Name",
    display_name: "Verified Name",
    headline: "Backend Engineer",
    hero_intro: "Verified introduction.",
    about: "Verified biography.",
    philosophy: "Verified philosophy.",
    current_focus: "Verified focus.",
    career_interests: "Verified interests.",
    location: "Verified location",
    email: "verified@example.com",
    availability: { status: "open", note: "Available" },
    portrait: null,
    updated_at: "2026-12-11T10:00:00+05:45",
  });
}

describe("portfolio pages", () => {
  it("renders verified Home API values and featured project links", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/profile/") {
          return jsonResponse({
            full_name: "Verified Full Name",
            display_name: "Verified Name",
            headline: "Backend Engineer",
            hero_intro: "I build verified backend systems.",
            about: "A verified about summary.",
            philosophy: "",
            current_focus: "",
            career_interests: "",
            location: "Verified location",
            email: "verified@example.com",
            availability: { status: "open", note: "Available for verified roles" },
            portrait: null,
            updated_at: "2026-12-11T10:00:00+05:45",
          });
        }
        if (path === "/api/projects/?featured=true&page_size=9") {
          return jsonResponse({
            count: 1,
            next: null,
            previous: null,
            results: [
              {
                slug: "verified-project",
                title: "Verified Project",
                tagline: "A verified project tagline",
                category: { name: "Backend", slug: "backend" },
                tech_stack: ["Django", "PostgreSQL"],
                year: 2026,
                cover_image: null,
                is_featured: true,
              },
            ],
          });
        }
        if (path === "/api/skill-categories/") {
          return jsonResponse([
            {
              name: "Backend Development",
              slug: "backend-development",
              skills: [{ name: "Django" }, { name: "PostgreSQL" }],
            },
          ]);
        }
        if (path === "/api/social-links/") {
          return jsonResponse([
            {
              platform: "github",
              label: "GitHub",
              url: "https://example.com/github",
              icon_key: "github",
            },
          ]);
        }
        throw new Error(`Unexpected request: ${path}`);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Verified Name", level: 1 })).toBeTruthy();
    expect(screen.getByText("Backend Engineer")).toBeTruthy();
    expect(screen.getByText("I build verified backend systems.")).toBeTruthy();
    expect(screen.getByText("Available for verified roles")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: /Verified Project/i }).getAttribute("href"),
    ).toBe("/projects/verified-project");
    expect(screen.getByText("Django · PostgreSQL")).toBeTruthy();
    for (const link of screen.getAllByRole("link", { name: "GitHub" })) {
      expect(link.getAttribute("href")).toBe("https://example.com/github");
    }
  });

  it("shows an explicit empty profile state instead of invented Home content", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/profile/") {
          return jsonResponse({ detail: "Profile is not configured." }, 404);
        }
        if (path === "/api/projects/?featured=true&page_size=9") {
          return jsonResponse({ count: 0, next: null, previous: null, results: [] });
        }
        if (path === "/api/skill-categories/") {
          return jsonResponse([]);
        }
        if (path === "/api/social-links/") {
          return jsonResponse([]);
        }
        throw new Error(`Unexpected request: ${path}`);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "Profile not available" })).toBeTruthy();
    expect(screen.getByText("Profile information has not been configured yet.")).toBeTruthy();
  });

  it.each(["/", "/about"])(
    "shows a retryable error instead of a missing-profile state when %s profile loading fails",
    async (path) => {
      let profileRequests = 0;
      vi.stubGlobal(
        "fetch",
        vi.fn(async (input: RequestInfo | URL) => {
          const requestPath = String(input);
          if (requestPath === "/api/profile/") {
            profileRequests += 1;
            if (profileRequests <= 2) {
              throw new TypeError("Network unavailable");
            }
            return profileResponse();
          }
          if (requestPath === "/api/projects/?featured=true&page_size=9") {
            return jsonResponse({ count: 0, next: null, previous: null, results: [] });
          }
          if (
            requestPath === "/api/skill-categories/" ||
            requestPath === "/api/social-links/" ||
            requestPath === "/api/education/" ||
            requestPath === "/api/experience/"
          ) {
            return jsonResponse([]);
          }
          throw new Error(`Unexpected request: ${requestPath}`);
        }),
      );

      render(
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>,
      );

      expect(await screen.findByText("Profile could not be loaded.")).toBeTruthy();
      screen.getByRole("button", { name: /try again/i }).click();

      expect(await screen.findByRole("heading", { name: path === "/" ? "Verified Name" : "About" })).toBeTruthy();
      expect(screen.queryByRole("heading", { name: "Profile not available" })).toBeNull();
    },
  );

  it("renders About API values and explicit missing-content states", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/profile/") {
          return jsonResponse({
            full_name: "Verified Full Name",
            display_name: "Verified Name",
            headline: "Backend Engineer",
            hero_intro: "Verified introduction.",
            about: "Verified biography.",
            philosophy: "Verified philosophy.",
            current_focus: "Verified focus.",
            career_interests: "Verified interests.",
            location: "Verified location",
            email: "verified@example.com",
            availability: { status: "open", note: "Available" },
            portrait: null,
            updated_at: "2026-12-11T10:00:00+05:45",
          });
        }
        if (path === "/api/skill-categories/") {
          return jsonResponse([]);
        }
        if (path === "/api/education/") {
          return jsonResponse([]);
        }
        if (path === "/api/experience/") {
          return jsonResponse([]);
        }
        throw new Error(`Unexpected request: ${path}`);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/about"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByRole("heading", { name: "About", level: 1 })).toBeTruthy();
    expect(screen.getByText("Verified biography.")).toBeTruthy();
    expect(screen.getByText("Verified philosophy.")).toBeTruthy();
    expect(screen.getByText("Verified focus.")).toBeTruthy();
    expect(screen.getByText("Verified interests.")).toBeTruthy();
    expect(screen.getByRole("heading", { name: "No skills yet" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "No education yet" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "No experience yet" })).toBeTruthy();
  });

  it.each([
    ["/api/skill-categories/", "Skills could not be loaded.", "No skills yet"],
    ["/api/education/", "Education could not be loaded.", "No education yet"],
    ["/api/experience/", "Experience could not be loaded.", "No experience yet"],
  ])("shows a retryable ErrorState when %s fails", async (failedPath, errorMessage, emptyMessage) => {
    let failedRequests = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/profile/") {
          return profileResponse();
        }
        if (path === failedPath && failedRequests++ === 0) {
          return jsonResponse({ detail: "Unavailable" }, 503);
        }
        if (
          path === "/api/skill-categories/" ||
          path === "/api/education/" ||
          path === "/api/experience/" ||
          path === "/api/social-links/"
        ) {
          return jsonResponse([]);
        }
        throw new Error(`Unexpected request: ${path}`);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/about"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText(errorMessage)).toBeTruthy();
    screen.getByRole("button", { name: /try again/i }).click();

    expect(await screen.findByRole("heading", { name: emptyMessage })).toBeTruthy();
    expect(screen.queryByText(errorMessage)).toBeNull();
  });

  it("shows a retryable ErrorState when Home skills fail to load", async () => {
    let skillRequests = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const path = String(input);
        if (path === "/api/profile/") {
          return profileResponse();
        }
        if (path === "/api/projects/?featured=true&page_size=9") {
          return jsonResponse({ count: 0, next: null, previous: null, results: [] });
        }
        if (path === "/api/skill-categories/" && skillRequests++ === 0) {
          return jsonResponse({ detail: "Unavailable" }, 503);
        }
        if (path === "/api/skill-categories/" || path === "/api/social-links/") {
          return jsonResponse([]);
        }
        throw new Error(`Unexpected request: ${path}`);
      }),
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Skills could not be loaded.")).toBeTruthy();
    screen.getByRole("button", { name: /try again/i }).click();

    expect(await screen.findByRole("heading", { name: "No skills yet" })).toBeTruthy();
    expect(screen.queryByText("Skills could not be loaded.")).toBeNull();
  });

  it("renders route headings and a custom 404 page for unmatched routes", () => {
    render(
      <MemoryRouter initialEntries={["/not-a-route"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Page not found", level: 1 })).toBeTruthy();
    expect(screen.getByRole("link", { name: "Return home" }).getAttribute("href")).toBe("/");
  });

  it("renders an index-style project list only from supplied project values", () => {
    render(
      <MemoryRouter>
        <ProjectIndex
          projects={[
            {
              slug: "listed-project",
              title: "Listed Project",
              tagline: "Listed tagline",
              category: { name: "Security", slug: "security" },
              tech_stack: ["Python"],
              year: 2025,
              cover_image: null,
              is_featured: true,
            },
          ]}
        />
      </MemoryRouter>,
    );

    const link = screen.getByRole("link", { name: /Listed Project/i });
    expect(link.getAttribute("href")).toBe("/projects/listed-project");
    expect(within(link).getByText("Security")).toBeTruthy();
    expect(within(link).getByText("2025")).toBeTruthy();
  });

  it("renders education and experience in the shared timeline", () => {
    render(
      <Timeline
        education={[
          {
            institution: "Verified College",
            degree: "Bachelor of Engineering",
            field_of_study: "Computer Engineering",
            location: "Verified City",
            start_date: "2022-09-01",
            end_date: null,
            is_current: true,
            description: "Verified education description",
          },
        ]}
        experience={[
          {
            kind: "internship",
            role: "Backend Intern",
            organization: "Verified Company",
            location: "Remote",
            start_date: "2025-06-01",
            end_date: "2025-09-30",
            is_current: false,
            description: "Verified experience description",
            highlights: ["Verified highlight"],
          },
        ]}
      />,
    );

    expect(screen.getByText("Verified College")).toBeTruthy();
    expect(screen.getByText("Bachelor of Engineering")).toBeTruthy();
    expect(screen.getByText("Verified Company")).toBeTruthy();
    expect(screen.getByText("Backend Intern")).toBeTruthy();
  });
});
