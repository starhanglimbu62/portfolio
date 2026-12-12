import { describe, expect, it } from "vitest";
import { portfolio } from "./portfolio";
import { isPublicAssetPath } from "../types/content";

describe("portfolio content", () => {
  it("provides every required collection", () => {
    expect(portfolio).toHaveProperty("socialLinks");
    expect(portfolio).toHaveProperty("skillCategories");
    expect(portfolio).toHaveProperty("projectCategories");
    expect(portfolio).toHaveProperty("projects");
    expect(portfolio).toHaveProperty("certifications");
    expect(portfolio).toHaveProperty("cvs");
    expect(portfolio).toHaveProperty("education");
    expect(portfolio).toHaveProperty("experience");
  });

  it("allows the profile to be unavailable", () => {
    expect(portfolio.profile).toBeNull();
  });

  it("accepts empty collections until verified content is available", () => {
    expect(portfolio.socialLinks).toEqual([]);
    expect(portfolio.skillCategories).toEqual([]);
    expect(portfolio.projectCategories).toEqual([]);
    expect(portfolio.projects).toEqual([]);
    expect(portfolio.certifications).toEqual([]);
    expect(portfolio.cvs).toEqual([]);
    expect(portfolio.education).toEqual([]);
    expect(portfolio.experience).toEqual([]);
  });

  it("keeps project slugs unique", () => {
    const slugs = portfolio.projects.map((project) => project.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("uses root-relative public paths rather than API paths", () => {
    const paths = [
      portfolio.profile?.portrait,
      ...portfolio.projects.flatMap((project) => [
        project.cover_image,
        ...project.images.map((image) => image.image),
      ]),
      ...portfolio.certifications.map((certification) => certification.file),
      ...portfolio.cvs.map((cv) => cv.file),
    ];

    for (const path of paths) {
      if (path === null || path === undefined) {
        continue;
      }

      expect(isPublicAssetPath(path)).toBe(true);
      expect(path).not.toContain("/api/");
    }
  });

  it("rejects protocol-relative asset paths while allowing root-relative paths", () => {
    expect(isPublicAssetPath("//cdn.example/assets/file.pdf")).toBe(false);
    expect(isPublicAssetPath("/\\evil.example/file.png")).toBe(false);
    expect(isPublicAssetPath("/assets/file.pdf")).toBe(true);
  });
});
