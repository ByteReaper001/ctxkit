import { test } from "node:test";
import assert from "node:assert/strict";
import { parseArgs } from "../src/cli.js";

test("defaults to redaction on and output context.md", () => {
  const options = parseArgs([]);
  assert.equal(options.redact, true);
  assert.equal(options.output, "context.md");
});

test("parses boolean flags", () => {
  const options = parseArgs(["--diff", "--stats", "--tree", "--no-redact"]);
  assert.equal(options.diff, true);
  assert.equal(options.stats, true);
  assert.equal(options.tree, true);
  assert.equal(options.redact, false);
});

test("collects repeatable include and exclude patterns", () => {
  const options = parseArgs([
    "--include", "src/**",
    "--include", "lib/**",
    "--exclude", "**/*.test.js",
  ]);
  assert.deepEqual(options.include, ["src/**", "lib/**"]);
  assert.deepEqual(options.exclude, ["**/*.test.js"]);
});

test("accepts short and long output flags", () => {
  assert.equal(parseArgs(["-o", "pr.md"]).output, "pr.md");
  assert.equal(parseArgs(["--output", "pr.md"]).output, "pr.md");
});

test("throws on unknown options", () => {
  assert.throws(() => parseArgs(["--bogus"]), /unknown option/);
});

test("throws when a value flag has no value", () => {
  assert.throws(() => parseArgs(["-o"]), /requires a value/);
  assert.throws(() => parseArgs(["--include", "--diff"]), /requires a value/);
});