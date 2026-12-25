# morphctx

Local-first CLI that turns your codebase into one LLM-ready Markdown file (`context.md`) with a single command. No accounts, no servers, no paid APIs.

```bash
npx morphctx
```

## Features

- Packs the whole project into one Markdown file with a directory tree and fenced source blocks
- Respects `.gitignore` and skips junk folders, lockfiles, and binary files
- Redacts common secrets by default (AWS, GitHub, Slack, Google, Stripe keys, private key blocks, assigned passwords)
- Estimates token counts and shows the largest files with `--stats`
- Packs only changed files with `--diff`
- Interactive menu when you run `morph` with no arguments

## Install

```bash
npm install -g morphctx
morph --version
```

Or run it without installing:

```bash
npx morphctx
```

## Usage

```bash
morph                          # pack the whole project
morph --diff                   # only files changed since HEAD
morph --stats                  # also print the top 5 largest files by tokens
morph --tree                   # print the file tree
morph -o review.md             # write to a different file
morph --include "src/**"       # keep only matching paths
morph --exclude "**/*.test.js" # drop matching paths
```

## Options

| Command | What it does |
|---|---|
| `morph` | Packs the whole project into an LLM-ready Markdown file |
| `--diff` | Pack only files changed since HEAD |
| `--stats` | Print the top 5 largest files by estimated tokens |
| `--tree` | Print the included file tree to stdout |
| `-o, --output <file>` | Output path (default: `context.md`) |
| `--include <pattern>` | Keep only matching paths (repeatable) |
| `--exclude <pattern>` | Drop matching paths (repeatable) |
| `--no-redact` | Disable secret redaction (use with care) |
| `-h, --help` | Show help |
| `-v, --version` | Show the version |

## Limits

- **Redaction is pattern-based.** It catches common formats but can miss unusual secrets. Review `context.md` before sharing it.
- **Token counts are estimates** (about 4 characters per token), not the exact count for any model.
- **`--diff` covers tracked files.** Brand-new files appear in a plain `morph` run but not in `--diff` until you `git add` them.

## Development

```bash
git clone https://github.com/ByteReaper001/morphctx.git
cd morphctx
npm install
npm test
node bin/morph.js
```

## License

MIT. See [LICENSE](LICENSE).