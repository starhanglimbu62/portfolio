import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

import App from "../App";
import { CvCard } from "../components/CvCard";
import type { CVDocument } from "../types/content";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("static portfolio content", () => {
  it("shows a mailto action and contact form when profile email is configured", () => {
    render(
      <MemoryRouter initialEntries={["/contact"]}>
        <App />
      </MemoryRouter>,
    );

    const mailto = document.querySelector('a[href^="mailto:"]');
    expect(mailto).not.toBeNull();
    expect(mailto?.getAttribute("href")).toBe("mailto:limbustarhang@gmail.com");
    expect(screen.getByRole("button", { name: "Open email draft" })).toBeTruthy();
    expect(screen.getByLabelText("Name")).toBeTruthy();
    expect(screen.getByLabelText("Message")).toBeTruthy();
  });

  it("presents the primary role, specializations, and engineering evidence on the site", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getAllByText(/Software Engineer/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Backend Engineering/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Full-Stack Development/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/AI Integration/).length).toBeGreaterThan(0);

    unmount();
    render(
      <MemoryRouter initialEntries={["/projects/chitthiai"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Objective" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Challenges" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Engineering decisions" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "Status" })).toBeTruthy();
  });

  it("keeps CV-backed experience and prototype scope visible", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/about"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText("Trainee (OJT)")).toBeTruthy();
    expect(screen.getByText("Ilam Municipality")).toBeTruthy();

    unmount();
    render(
      <MemoryRouter initialEntries={["/projects/identityai"]}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText("AGE_OVER_18 zero-knowledge claim flow (prototype)")).toBeTruthy();
    expect(screen.getByText(/Prototype\/concept project/)).toBeTruthy();
  });

  it("uses only the supplied local CV file and hides actions when it is absent", () => {
    const cv: CVDocument = {
      slug: "backend",
      title: "Backend CV",
      description: "",
      target_role: "Backend Engineer",
      file: "/assets/backend-cv.pdf",
      version: "1",
      updated_at: "2026-01-01",
    };

    const { rerender } = render(<CvCard cv={cv} />);
    expect(screen.getByRole("link", { name: "Download CV" }).getAttribute("href")).toBe(
      "/assets/backend-cv.pdf",
    );
    expect(screen.getByRole("button", { name: "Preview Backend CV" })).toBeTruthy();

    rerender(<CvCard cv={{ ...cv, file: null }} />);
    expect(screen.queryByRole("link", { name: "Download CV" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Preview Backend CV" })).toBeNull();
  });

  it("renders the app without requesting API data", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    for (const path of [
      "/",
      "/about",
      "/projects",
      "/projects?category=unknown&page=4",
      "/projects/missing",
      "/certifications",
      "/cv",
      "/contact",
    ]) {
      const { unmount } = render(
        <MemoryRouter initialEntries={[path]}>
          <App />
        </MemoryRouter>,
      );
      unmount();
    }

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows deliberate empty states for an unknown project category and slug", () => {
    const { unmount } = render(
      <MemoryRouter initialEntries={["/projects?category=unknown"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "No projects found" })).toBeTruthy();

    unmount();
    render(
      <MemoryRouter initialEntries={["/projects/missing"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Project not found" })).toBeTruthy();
  });
});
