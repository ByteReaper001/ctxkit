import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(here, "..", "package.json"), "utf8"));

const HELP = `morph - turn a codebase into one LLM-ready Markdown file

Usage:
  morph [options]

Options:
  --diff                 Pack only files changed since HEAD
  --stats                Print the top 5 largest files by estimated tokens
  --tree                 Print the included file tree to stdout
  -o, --output <file>    Output path (default: context.md)
  --include <pattern>    Keep only matching paths (repeatable)
  --exclude <pattern>    Drop matching paths (repeatable)
  --no-redact            Disable secret redaction (use with care)
  -h, --help             Show this help
  -v, --version          Show the version
`;

const VALUE_FLAGS = new Set(["-o", "--output", "--include", "--exclude"]);
const BOOLEAN_FLAGS = new Set([
  "--diff", "--stats", "--tree", "--no-redact", "-h", "--help", "-v", "--version",
]);

export function parseArgs(argv) {
  const options = {
    diff: false,
    stats: false,
    tree: false,
    redact: true,
    output: "context.md",
    include: [],
    exclude: [],
    help: false,
    version: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (VALUE_FLAGS.has(arg)) {
      const value = argv[i + 1];
      if (value === undefined || value.startsWith("-")) {
        throw new UsageError(`${arg} requires a value`);
      }
      i++;
      switch (arg) {
        case "-o":
        case "--output":
          options.output = value;
          break;
        case "--include":
          options.include.push(value);
          break;
        case "--exclude":
          options.exclude.push(value);
          break;
      }
    } else if (BOOLEAN_FLAGS.has(arg)) {
      switch (arg) {
        case "--diff": options.diff = true; break;
        case "--stats": options.stats = true; break;
        case "--tree": options.tree = true; break;
        case "--no-redact": options.redact = false; break;
        case "-h":
        case "--help": options.help = true; break;
        case "-v":
        case "--version": options.version = true; break;
      }
    } else {
      throw new UsageError(`unknown option: ${arg}`);
    }
  }

  return options;
}

class UsageError extends Error {}

export async function run(argv) {
  let options;
  try {
    options = parseArgs(argv);
  } catch (err) {
    if (err instanceof UsageError) {
      console.error(`morph: ${err.message}`);
      console.error("Run 'morph --help' for usage.");
      process.exit(1);
    }
    throw err;
  }

  if (options.help) {
    process.stdout.write(HELP);
    return;
  }

  if (options.version) {
    console.log(pkg.version);
    return;
  }

  if (options.diff && options.include.length === 0 && options.exclude.length === 0) {
    // no-op guard kept simple; real diff filtering happens in git.js
  }

  const { walkProject } = await import("./walk.js");
  const { applyFilters } = await import("./filters.js");
  const { renderContext } = await import("./render.js");

  const files = await walkProject(options);
  const filtered = applyFilters(files, options);
  await renderContext(filtered, options);
}