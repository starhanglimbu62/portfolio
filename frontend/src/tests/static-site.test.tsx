import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("static app shell", () => {
  const appShell = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
  const globalCss = readFileSync(resolve(process.cwd(), "src/styles/global.css"), "utf8");

  it("does not disable browser zoom or touch zoom", () => {
    expect(appShell).not.toMatch(/gesture(?:start|change|end)/);
    expect(appShell).not.toMatch(/ctrlKey\s*&&/);
    expect(globalCss).not.toContain("touch-action: pan-x pan-y");
  });

  it("does not keep unused font packages", () => {
    const packageJson = JSON.parse(readFileSync(resolve(process.cwd(), "package.json"), "utf8"));

    expect(packageJson.dependencies).not.toHaveProperty("@fontsource-variable/geist");
  });
});

describe("Render static-site Blueprint", () => {
  it("defines only the approved static hosting service and SPA rewrite", () => {
    const blueprintPath = resolve(process.cwd(), "../render.yaml");
    expect(existsSync(blueprintPath)).toBe(true);

    const blueprint = readFileSync(blueprintPath, "utf8");

    expect(blueprint).toMatch(/^services:\s*$/m);
    expect(blueprint.match(/^\s{2}-\s+type:/gm)).toHaveLength(1);
    expect(blueprint).toMatch(/^\s{2}-\s+type:\s*web\s*$/m);
    expect(blueprint).toMatch(/^\s{4}runtime:\s*static\s*$/m);
    expect(blueprint).toMatch(/^\s{4}rootDir:\s*frontend\s*$/m);
    expect(blueprint).toMatch(/^\s{4}buildCommand:\s*npm ci && npm run build\s*$/m);
    expect(blueprint).toMatch(/^\s{4}staticPublishPath:\s*dist\s*$/m);
    expect(blueprint).toMatch(/^\s{6}-\s+type:\s*rewrite\s*$/m);
    expect(blueprint).toMatch(/^\s{8}source:\s*\/\*\s*$/m);
    expect(blueprint).toMatch(/^\s{8}destination:\s*\/index\.html\s*$/m);
    expect(blueprint).not.toMatch(/^\s*databases?\s*:/m);
    expect(blueprint).not.toMatch(/^\s*disk\s*:/m);
    expect(blueprint).not.toMatch(/^\s*(?:envVars|domains)\s*:/m);
  });
});
