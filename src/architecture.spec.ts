import { readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

const srcDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(srcDir, "..");

const entries = readdirSync(srcDir);
const components = entries.filter((name) => name.endsWith(".vue")).sort();
const specs = entries.filter((name) => name.endsWith(".spec.ts")).sort();
const wrapperSpecs = specs.filter((name) => name !== "architecture.spec.ts");
const readSrc = (name: string) => readFileSync(join(srcDir, name), "utf8");

const indexSource = readSrc("index.ts");
const exportPattern =
  /export\s+\{\s*default\s+as\s+(\w+)\s*\}\s+from\s+'(\.\/[^']+)'/g;
const exportsFromIndex = [...indexSource.matchAll(exportPattern)].map(
  (match) => ({
    name: match[1],
    file: match[2],
  }),
);

const importPattern = /from\s+'([^']+)'/g;

describe("architecture", () => {
  test("pairs every wrapper with exactly one spec and no orphan spec", () => {
    const expectedSpecs = components
      .map((name) => name.replace(/\.vue$/, ".spec.ts"))
      .sort();

    expect(wrapperSpecs).toEqual(expectedSpecs);
    expect(components.length).toBeGreaterThan(0);
  });

  test("exports every wrapper once from src/index.ts and nothing else", () => {
    const exportedFiles = exportsFromIndex.map((entry) => entry.file).sort();
    const expectedFiles = components.map((name) => `./${name}`).sort();

    expect(exportedFiles).toEqual(expectedFiles);
    expect(new Set(exportsFromIndex.map((entry) => entry.name)).size).toBe(
      exportsFromIndex.length,
    );
    expect(new Set(exportedFiles).size).toBe(exportedFiles.length);

    const nonEmptyLines = indexSource
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    expect(nonEmptyLines).toHaveLength(exportsFromIndex.length);

    for (const entry of exportsFromIndex) {
      expect(entry.name).toBe(
        entry.file.replace(/^\.\//, "").replace(/\.vue$/, ""),
      );
    }
  });

  test("keeps wrappers atomic: script setup, no styles and no cross-package imports", () => {
    for (const component of components) {
      const source = readSrc(component);

      expect(source.trimStart().startsWith('<script setup lang="ts">')).toBe(
        true,
      );
      expect(source).not.toMatch(/<style\b/i);
      expect(source).not.toMatch(/\bimport\s+['"][^'"]+\.css['"]/);
      expect(source).not.toMatch(/@infinitylib\//);
      expect(source).not.toMatch(/@ts-ignore|@ts-expect-error/);
      expect(source).not.toMatch(/(?::\s*any\b|\bas\s+any\b|<any>|Array<any>)/);

      for (const match of source.matchAll(importPattern)) {
        expect(["vue", "./choice-context"]).toContain(match[1]);
      }
    }
  });

  test("keeps wrapper specs focused, runnable and bound to their component", () => {
    for (const spec of wrapperSpecs) {
      const source = readSrc(spec);
      const component = spec.replace(/\.spec\.ts$/, ".vue");

      expect(source).not.toMatch(
        /\b(?:describe|test|it)\.(?:only|skip)\b|\b(?:fdescribe|fit|xdescribe|xit)\b/,
      );
      expect(source).toMatch(/\btest(?:\.each)?\s*\(/);
      expect(source).toContain(`from './${component}'`);
    }
  });

  test("keeps the Vue peer dependency and built package entry points aligned", () => {
    const pkg = JSON.parse(
      readFileSync(join(repoRoot, "package.json"), "utf8"),
    ) as {
      sideEffects: boolean;
      exports: Record<string, { types?: string; default?: string }>;
      main: string;
      module: string;
      types: string;
      files: string[];
      peerDependencies: Record<string, string>;
      dependencies?: Record<string, string>;
    };

    expect(Object.keys(pkg.peerDependencies)).toEqual(["vue"]);
    expect(pkg.dependencies).toBeUndefined();
    expect(pkg.sideEffects).toBe(false);
    expect(pkg.exports["."]).toEqual({
      types: "./dist/index.d.ts",
      default: "./dist/index.js",
    });
    expect(pkg.main).toBe("./dist/index.js");
    expect(pkg.module).toBe("./dist/index.js");
    expect(pkg.types).toBe("./dist/index.d.ts");
    expect(pkg.files).toContain("dist");
  });

  test("documents every exported wrapper in the README component table", () => {
    const readme = readFileSync(join(repoRoot, "README.md"), "utf8");
    for (const component of components) {
      const name = component.replace(/\.vue$/, "");
      expect(readme).toContain(`\`${name}\``);
    }
  });
});
