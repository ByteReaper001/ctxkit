import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import ignore from "ignore";
import { changedFiles } from "./git.js";

const DEFAULT_SKIP_DIRS = new Set([
  ".git", "node_modules", "dist", "build", "coverage", ".next", ".cache", ".venv", "__pycache__",
]);

const DEFAULT_SKIP_FILES = new Set([
  "package-lock.json", "yarn.lock", "pnpm-lock.yaml", "bun.lockb", "composer.lock", "Cargo.lock", "Gemfile.lock",
]);

const BINARY_SAMPLE_BYTES = 8000;

async function loadGitignore(root) {
  try {
    const content = await readFile(join(root, ".gitignore"), "utf8");
    return ignore().add(content);
  } catch {
    return ignore();
  }
}

async function isBinary(path) {
  const buffer = await readFile(path);
  const sample = buffer.subarray(0, BINARY_SAMPLE_BYTES);
  return sample.includes(0);
}

export async function walkProject(options = {}, root = process.cwd()) {
  const ig = await loadGitignore(root);
  const outputPath = options.output
    ? relative(root, join(root, options.output)).split(sep).join("/")
    : null;
  const files = [];

  async function visit(dir) {
    const entries = await readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(dir, entry.name);
      const rel = relative(root, fullPath).split(sep).join("/");

      if (entry.isDirectory()) {
        if (DEFAULT_SKIP_DIRS.has(entry.name)) continue;
        if (ig.ignores(rel + "/")) continue;
        await visit(fullPath);
        continue;
      }

      if (!entry.isFile()) continue;
      if (DEFAULT_SKIP_FILES.has(entry.name)) continue;
      if (ig.ignores(rel)) continue;
      if (outputPath && rel === outputPath) continue;
      if (await isBinary(fullPath)) continue;

      files.push(rel);
    }
  }

  await visit(root);
  const sorted = files.sort();

  if (options.diff) {
    const changed = await changedFiles(root);
    return sorted.filter((file) => changed.has(file));
  }

  return sorted;
}