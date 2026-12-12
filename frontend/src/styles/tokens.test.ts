// @vitest-environment node

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const stylesheet = readFileSync(new URL("./tokens.css", import.meta.url), "utf8");
const globalStylesheet = readFileSync(new URL("./global.css", import.meta.url), "utf8");

function token(name: string): string | undefined {
  return stylesheet.match(new RegExp(`^\\s*${name}:\\s*([^;]+);`, "m"))?.[1].trim();
}

describe("design tokens", () => {
  it("imports the self-hosted Geist Sans variable font", () => {
    expect(globalStylesheet).toContain('@import "@fontsource-variable/geist";');
    expect(token("--font-family-sans")).toContain('"Geist Variable"');
  });

  it("defines the approved palette and type scale", () => {
    expect(token("--bg")).toBe("#0B0C0F");
    expect(token("--surface")).toBe("#111319");
    expect(token("--surface-raised")).toBe("#171A21");
    expect(token("--fg")).toBe("#E8E6E1");
    expect(token("--muted")).toBe("#A6A9B0");
    expect(token("--faint")).toBe("#7C8089");
    expect(token("--line")).toBe("rgba(232, 230, 225, 0.12)");
    expect(token("--line-strong")).toBe("rgba(232, 230, 225, 0.22)");
    expect(token("--accent")).toBe("#7B93FF");
    expect(token("--accent-hover")).toBe("#9AACFF");
    expect(token("--on-accent")).toBe("#0B0C0F");
    expect(token("--success")).toBe("#7BD88F");
    expect(token("--danger")).toBe("#FF9B9B");
    expect(token("--selection-bg")).toBe("#7B93FF");
    expect(token("--selection-fg")).toBe("#0B0C0F");
    expect(token("--type-display")).toBe("clamp(3.25rem, 11vw, 9.5rem)");
    expect(token("--type-micro")).toBe("0.6875rem");
    expect(token("--section-space")).toBe("clamp(4.5rem, 9vw, 8rem)");
  });
});
