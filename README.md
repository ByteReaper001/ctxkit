# loompack

Local-first CLI that turns your codebase into one LLM-ready Markdown file (`context.md`) with a single command. No accounts, no servers, no paid APIs.

```bash
npx loompack
```

## Install

```bash
npm install -g loompack
loom --version
```

## Usage

```bash
loom                           # pack the whole project
loom --diff                    # only files changed since HEAD
loom --stats                   # also print the top 5 largest files by tokens
loom --tree                    # print the file tree
loom -o review.md              # write to a different file
loom --include "src/**"        # keep only matching paths
loom --exclude "**/*.test.js"  # drop matching paths
```

Run `loom` with no arguments in a terminal to open the interactive menu.

## Options

| Command | What it does |
|---|---|
| `loom` | Packs the whole project into an LLM-ready Markdown file |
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
- **Token counts are estimates** (about 4 characters per token), not exact counts for any model.
- **`--diff` covers tracked files.** New files appear in a plain run but not in `--diff` until you `git add` them.

## Development

```bash
git clone https://github.com/ByteReaper001/loompack.git
cd loompack
npm install
npm test
node bin/loom.js
```

## License

MIT. See [LICENSE](LICENSE).