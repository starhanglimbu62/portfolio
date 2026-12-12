import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { readFileSync } from "node:fs";

import App from "../App";

afterEach(cleanup);

describe("shared application layout", () => {
  it("moves focus to the page heading when the route changes", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    fireEvent.click(within(screen.getByRole("navigation", { name: "Primary" })).getByRole("link", { name: "About" }));
    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole("heading", { name: "About" })),
    );
  });

  it("moves focus to the final route heading after async page data loads", async () => {
    const pendingProfileResponses: ((response: Response) => void)[] = [];
    const profile = {
      full_name: "Star Hang Limbu",
      display_name: "Star Hang Limbu",
      headline: "Backend Engineer",
      hero_intro: "",
      about: "",
      philosophy: "",
      current_focus: "",
      career_interests: "",
      location: "Nepal",
      email: "star@example.com",
      availability: { status: "open", note: "" },
      portrait: null,
      updated_at: "2026-12-11T10:00:00+05:45",
    };
    vi.stubGlobal(
      "fetch",
      vi.fn((input: RequestInfo | URL) => {
        if (String(input) === "/api/profile/") {
          return new Promise<Response>((resolve) => pendingProfileResponses.push(resolve));
        }

        return Promise.resolve(new Response(JSON.stringify([]), { status: 200 }));
      }),
    );

    render(
      <MemoryRouter initialEntries={["/"]}>
        <App />
      </MemoryRouter>,
    );

    await waitFor(() => expect(pendingProfileResponses.length).toBeGreaterThanOrEqual(2));
    for (const resolve of pendingProfileResponses) {
      resolve(new Response(JSON.stringify(profile), { status: 200 }));
    }

    await waitFor(() => {
      expect(document.activeElement).toBe(
        screen.getByRole("heading", { name: "Star Hang Limbu" }),
      );
    });
  });

  it("renders a live, labelled loading state", async () => {
    const { LoadingState } = await import("../components/LoadingState");
    render(<LoadingState label="Loading projects" />);

    expect(screen.getByRole("status").getAttribute("aria-label")).toBe("Loading projects");
  });

  it("renders an actionable error state", async () => {
    const { ErrorState } = await import("../components/ErrorState");
    let retried = false;
    render(<ErrorState message="Projects could not be loaded." onRetry={() => (retried = true)} />);

    screen.getByRole("button", { name: /try again/i }).click();
    expect(retried).toBe(true);
    expect(screen.getByText("Projects could not be loaded.")).toBeTruthy();
  });

  it("renders an explanatory empty state", async () => {
    const { EmptyState } = await import("../components/EmptyState");
    render(<EmptyState title="No projects yet" message="Selected work will appear here." />);

    expect(screen.getByRole("heading", { name: "No projects yet" })).toBeTruthy();
    expect(screen.getByText("Selected work will appear here.")).toBeTruthy();
  });

  it("removes motion and transforms from reduced-motion styles", () => {
    const styles = readFileSync("src/styles/global.css", "utf8");
    const reducedMotion = styles.match(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/);

    expect(reducedMotion?.[1]).toMatch(/animation:\s*none\s*!important/);
    expect(reducedMotion?.[1]).toMatch(/transform:\s*none\s*!important/);
  });
});
