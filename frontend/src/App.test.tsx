import { cleanup, render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import App from "./App";

afterEach(() => {
  cleanup();
});

describe("route metadata", () => {
  it.each([
    ["/", "Star Hang Limbu | Software Engineer", "Software engineer in Nepal focused on backend engineering, full-stack development, and applied AI integration."],
    ["/projects", "Projects | Star Hang Limbu", "Software engineering projects by Star Hang Limbu, including backend APIs, full-stack applications, and applied AI systems."],
    ["/projects/example", "Project | Star Hang Limbu", "Project details from Star Hang Limbu's software engineering portfolio."],
    ["/about", "About | Star Hang Limbu", "Computer engineering student in Nepal focused on backend, full-stack, and applied AI software engineering."],
    ["/certifications", "Certifications | Star Hang Limbu", "Professional certifications and verified credentials held by Star Hang Limbu."],
    ["/cv", "CV | Star Hang Limbu", "Curriculum vitae documents for Star Hang Limbu."],
    ["/contact", "Contact | Star Hang Limbu", "Contact Star Hang Limbu about software engineering internships, junior roles, and project collaborations."],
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
