import { cleanup, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import App from "./App";

afterEach(() => {
  cleanup();
});

describe("route metadata", () => {
  it.each([
    ["/", "Star Hang Limbu | Software Engineer", "Portfolio of Star Hang Limbu — computer engineering student building web, backend, and AI projects."],
    ["/projects", "Work | Star Hang Limbu", "Selected project work by Star Hang Limbu."],
    ["/projects/example", "Project | Star Hang Limbu", "Project details from Star Hang Limbu's portfolio."],
    ["/about", "About | Star Hang Limbu", "About Star Hang Limbu and his engineering focus."],
    ["/certifications", "Certifications | Star Hang Limbu", "Certifications held by Star Hang Limbu."],
    ["/cv", "CV | Star Hang Limbu", "Curriculum vitae documents for Star Hang Limbu."],
    ["/contact", "Contact | Star Hang Limbu", "Contact Star Hang Limbu."],
    ["/not-a-route", "Page not found | Star Hang Limbu", "The requested page could not be found."],
  ])("sets title, description, and canonical for %s", async (path, title, description) => {
    render(
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(document.title).toBe(title);
      expect(document.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
        description,
      );
      expect(document.querySelector('link[rel="canonical"]')?.getAttribute("href")).toBe(
        `https://starhanglimbu.com.np${path === "/" ? "/" : path}`,
      );
      expect(document.querySelector('meta[property="og:title"]')?.getAttribute("content")).toBe(
        title,
      );
    });
  });
});
