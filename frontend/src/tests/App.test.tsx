import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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
      expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Background and approach" })),
    );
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
