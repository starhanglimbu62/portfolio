import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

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
