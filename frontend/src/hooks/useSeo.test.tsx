import { cleanup, render, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";

import { HomePage } from "../pages/HomePage";
import { ProjectsPage } from "../pages/ProjectsPage";

afterEach(() => {
  cleanup();
  document.head.querySelector('meta[property="og:image"]')?.remove();
});

function expectSeo(title: string, description: string, route: string) {
  const expectedUrl = `https://starhanglimbu.com.np${route}`;

  expect(document.querySelector<HTMLMetaElement>('meta[property="og:title"]')?.content).toBe(title);
  expect(document.querySelector<HTMLMetaElement>('meta[name="description"]')?.content).toBe(description);
  expect(document.querySelector<HTMLMetaElement>('meta[property="og:description"]')?.content).toBe(description);
  expect(document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href).toBe(expectedUrl);
  expect(document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.content).toBe(expectedUrl);
  expect(document.querySelector('meta[property="og:image"]')).toBeNull();
}

describe("route SEO metadata", () => {
  it("sets the root title, description, and absolute apex URLs without an image", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <Routes>
          <Route element={<HomePage />} path="/" />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(document.title).toBe("Star Hang Limbu | Software Engineer");
      expectSeo(
        "Star Hang Limbu | Software Engineer",
        "Software engineer and computer engineering student in Nepal. Backend-focused projects built with Django, FastAPI, React, and applied AI.",
        "/",
      );
    });
  });

  it("sets nested-route metadata and removes an image left by a previous route", async () => {
    const staleImage = document.createElement("meta");
    staleImage.setAttribute("property", "og:image");
    staleImage.content = "https://starhanglimbu.com.np/old-image.jpg";
    document.head.append(staleImage);

    render(
      <MemoryRouter initialEntries={["/projects"]}>
        <Routes>
          <Route element={<ProjectsPage />} path="/projects" />
        </Routes>
      </MemoryRouter>,
    );

    await waitFor(() => {
      expect(document.title).toBe("Projects | Star Hang Limbu");
      expectSeo(
        "Projects | Star Hang Limbu",
        "Software projects by Star Hang Limbu, including backend APIs, full-stack applications, and applied AI systems.",
        "/projects",
      );
    });
  });
});
