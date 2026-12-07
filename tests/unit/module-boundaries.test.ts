import { readdir, readFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const sourceRoot = join(projectRoot, "src");

async function sourceFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? sourceFiles(path) : path.endsWith(".ts") || path.endsWith(".tsx") ? [path] : [];
    }),
  );
  return files.flat();
}

function importedSpecifiers(source: string): string[] {
  const specifiers: string[] = [];
  const importPattern = /(?:from\s*|import\s*)["']([^"']+)["']/g;
  for (const match of source.matchAll(importPattern)) specifiers.push(match[1]);
  return specifiers;
}

function resolvesInto(specifier: string, importer: string, moduleName: string) {
  const resolved = specifier.startsWith("@/")
    ? resolve(sourceRoot, specifier.slice(2))
    : specifier.startsWith(".")
      ? resolve(dirname(importer), specifier)
      : null;
  if (!resolved) return false;
  const normalized = `${resolved}${sep}`;
  const modulePath = `${resolve(sourceRoot, moduleName)}${sep}`;
  return normalized.startsWith(modulePath);
}

describe("source module boundaries", () => {
  it("keeps the domain independent from frameworks, application, UI, and infrastructure", async () => {
    const files = await sourceFiles(join(sourceRoot, "domain"));
    const violations: string[] = [];

    for (const file of files) {
      const imports = importedSpecifiers(await readFile(file, "utf8"));
      for (const specifier of imports) {
        if (
          /^(react|next)(\/|$)/.test(specifier) ||
          /^@supabase(\/|$)/.test(specifier) ||
          ["application", "infrastructure", "ui", "config"].some((moduleName) =>
            resolvesInto(specifier, file, moduleName),
          )
        ) {
          violations.push(`${relative(projectRoot, file)} imports ${specifier}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it("keeps application contracts independent from UI and infrastructure", async () => {
    const files = await sourceFiles(join(sourceRoot, "application"));
    const violations: string[] = [];

    for (const file of files) {
      const imports = importedSpecifiers(await readFile(file, "utf8"));
      for (const specifier of imports) {
        if (
          /^(react|next)(\/|$)/.test(specifier) ||
          /^@supabase(\/|$)/.test(specifier) ||
          ["infrastructure", "ui"].some((moduleName) =>
            resolvesInto(specifier, file, moduleName),
          )
        ) {
          violations.push(`${relative(projectRoot, file)} imports ${specifier}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });
});
