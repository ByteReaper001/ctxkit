import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { walkProject } from "../src/walk.js";

async function makeProject(files) {
  const root = await mkdtemp(join(tmpdir(), "ctxkit-"));
  for (const [path, content] of Object.entries(files)) {
    const full = join(root, path);
    await mkdir(join(full, ".."), { recursive: true });
    await writeFile(full, content);
  }
  return root;
}

test("respects .gitignore rules", async () => {
  const root = await makeProject({
    ".gitignore": "secret.txt\nlogs/\n",
    "keep.js": "console.log(1)",
    "secret.txt": "hidden",
    "logs/app.log": "entry",
  });
  const files = await walkProject({}, root);
  assert.deepEqual(files, [".gitignore", "keep.js"]);
});

test("skips default junk directories and lockfiles", async () => {
  const root = await makeProject({
    "app.js": "x",
    "node_modules/pkg/index.js": "x",
    "package-lock.json": "{}",
  });
  const files = await walkProject({}, root);
  assert.deepEqual(files, ["app.js"]);
});

test("skips binary files", async () => {
  const root = await makeProject({
    "text.txt": "hello",
  });
  await writeFile(join(root, "image.bin"), Buffer.from([0x89, 0x50, 0x00, 0x47]));
  const files = await walkProject({}, root);
  assert.deepEqual(files, ["text.txt"]);
});

test("excludes the output file from its own pack", async () => {
  const root = await makeProject({
    "app.js": "x",
    "context.md": "old output",
  });
  const files = await walkProject({ output: "context.md" }, root);
  assert.deepEqual(files, ["app.js"]);
});