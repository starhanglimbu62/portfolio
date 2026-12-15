/** @vitest-environment node */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const tokens = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");
const globalCss = readFileSync(new URL("./global.css", import.meta.url), "utf8");
const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

function token(name: string): string | undefined {
  const match = tokens.match(new RegExp(`^\\s*${name}:\\s*([^;]+);`, "m"));
  return match?.[1].trim();
}

describe("design tokens", () => {
  it("uses the intended typography system", () => {
    const fontSource = `${globalCss}\n${indexHtml}`;
    expect(fontSource).toContain("IBM+Plex+Sans");
    expect(fontSource).toContain("IBM+Plex+Mono");
    expect(token("--font-sans")).toContain("IBM Plex Sans");
    expect(token("--font-mono")).toContain("IBM Plex Mono");
  });

  it("defines the warm portfolio palette and core scale", () => {
    expect(token("--bg")).toBe("#F6F5F1");
    expect(token("--surface")).toBe("#FCFCFA");
    expect(token("--fg")).toBe("#191A1C");
    expect(token("--muted")).toBe("#5F615D");
    expect(token("--line")).toBe("#D8D7D2");
    expect(token("--accent")).toBe("#285F52");
    expect(token("--accent-hover")).toBe("#1E4A40");
    expect(token("--on-accent")).toBe("#F6F5F1");
    expect(token("--danger")).toBe("#B54A3C");
    expect(token("--text-display")).toBe("clamp(3rem, 8.5vw, 6.75rem)");
    expect(token("--section-space")).toBe("clamp(3.5rem, 7vw, 7.5rem)");
    expect(token("--container-max")).toBe("clamp(20rem, 92vw, 86rem)");
  });

  it("keeps global styles wired to tokens", () => {
    expect(globalCss).toContain('@import "./tokens.css";');
    expect(globalCss).toContain("font-family: var(--font-sans)");
    expect(globalCss).toContain("background: var(--bg)");
  });
});
