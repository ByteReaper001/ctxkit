# loompack

Turn a local codebase into a single LLM-ready Markdown file (`context.md`) with one command—built for fast code reviews, debugging handoffs, and architectural context without pasting files one by one.

Local-first by design: no accounts, no servers, no paid APIs, and secret redaction on by default.

## Quick Start

```bash
npx loompack
```

## Install

Install globally via npm:

```bash
npm install -g loompack
loom --version
```

If you run into permission errors on macOS/Linux with global npm installs, configure a user-level npm prefix or use `npx loompack` instead of `sudo`.

## Why loompack

Pasting a repo into an LLM chat usually means either missing cross-file context or burning tokens on lockfiles, build artifacts, and test noise. `loompack` bundles your project into a structured `context.md` locally so you can:

- Hand full repo context to a model for refactors, bug hunts, or PR reviews
- Scope bundles to recent changes (`--diff`) or specific folders (`--include` / `--exclude`)
- Inspect token hotspots (`--stats`) and directory structure (`--tree`) before sharing
- Strip common credential patterns automatically before the output leaves your editor

## Usage

```bash
loom                           # pack the whole project into context.md
loom --diff                    # pack only files changed since HEAD
loom --stats                   # print the top 5 largest files by estimated tokens
loom --tree                    # print the included file tree to stdout
loom -o review.md              # write to a custom output file
loom --include "src/**"        # keep only matching paths
loom --exclude "**/*.test.js"  # drop matching paths
```

Running `loom` with no arguments in an interactive terminal opens the menu.

## Options

| Flag / Command | What it does |
|---|---|
| `loom` | Packs the project into an LLM-ready Markdown file |
| `--diff` | Pack only files changed since `HEAD` |
| `--stats` | Print the top 5 largest files by estimated tokens |
| `--tree` | Print the included file tree to stdout |
| `-o, --output <file>` | Output path (default: `context.md`) |
| `--include <pattern>` | Keep only matching paths (repeatable) |
| `--exclude <pattern>` | Drop matching paths (repeatable) |
| `--no-redact` | Disable secret redaction (use with care) |
| `-h, --help` | Show help |
| `-v, --version` | Show the version |

## Caveats & Limits

- **Redaction is heuristic.** Pattern-based scrubbing catches common tokens/keys, not every custom secret—always skim `context.md` before sharing.
- **Token counts are rough estimates** (~4 chars/token), not tokenizer-exact counts for a specific provider.
- **`--diff` tracks committed/staged changes.** Untracked new files are included in a full pack, not in `--diff`, until `git add`.

## License

MIT — see [LICENSE](LICENSE).
