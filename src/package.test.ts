import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

type PackageJson = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  exports?: Record<string, unknown>;
  license?: string;
  peerDependencies?: Record<string, string>;
  scripts?: Record<string, string>;
};

type TypeDocConfig = {
  entryPoints?: string[];
  out?: string;
  readme?: string;
};

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), "..");

describe("package metadata", () => {
  test("publishes with MIT license metadata", () => {
    const packageJson = readJson<PackageJson>("package.json");
    const license = readText("LICENSE");

    expect(packageJson.license).toBe("MIT");
    expect(license).toContain("MIT License");
    expect(license).toContain("Copyright (c) 2026 Moritz Brantner");
  });

  test("exposes TypeDoc scripts and API documentation config", () => {
    const packageJson = readJson<PackageJson>("package.json");
    const typedoc = readJson<TypeDocConfig>("typedoc.json");

    expect(packageJson.devDependencies?.typedoc).toBeTruthy();
    // The site is the examples gallery with the API reference under /api.
    expect(packageJson.scripts?.docs).toBe("vite build --outDir ../docs --emptyOutDir && typedoc");
    expect(packageJson.scripts?.["docs:check"]).toBe("typedoc --emit none");
    expect(typedoc.entryPoints).toEqual(["src/index.ts"]);
    expect(typedoc.out).toBe("docs/api");
    expect(typedoc.readme).toBe("README.md");
  });

  test("publishes the supported React 19 peer contract", () => {
    const packageJson = readJson<PackageJson>("package.json");
    const readme = readText("README.md");

    expect(packageJson.peerDependencies?.react).toBe("^19.0.0");
    expect(packageJson.peerDependencies?.["react-dom"]).toBe("^19.0.0");
    expect(packageJson.peerDependencies?.recharts).toBe("^3.0.0");
    expect(readme).toContain(
      "bun add --trust @moritzbrantner/charts@git+https://github.com/moritzbrantner/charts.git#<commit-sha> react react-dom recharts",
    );
  });

  test("keeps UI tooling out of the published runtime contract", () => {
    const packageJson = readJson<PackageJson>("package.json");

    expect(packageJson.dependencies?.["@moritzbrantner/ui"]).toBeUndefined();
    expect(packageJson.peerDependencies?.["@moritzbrantner/ui"]).toBeUndefined();
    expect(packageJson.devDependencies?.["@moritzbrantner/ui"]).toBeTruthy();
    expect(packageJson.exports?.["./styles.css"]).toBe("./dist/styles.css");
  });
});

function readJson<T>(relativePath: string): T {
  return JSON.parse(readText(relativePath)) as T;
}

function readText(relativePath: string): string {
  return readFileSync(resolve(rootDir, relativePath), "utf8");
}
