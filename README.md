# loompack

**Your codebase, structured for AI.**

`loompack` transforms a local codebase into a single, structured, LLM-ready Markdown file (`context.md`) with one command.

Designed for code reviews, debugging sessions, refactoring workflows, and architectural handoffs, it brings your project's relevant context together without requiring you to manually copy and paste individual files.

**Local-first by design.** No accounts, external servers, paid APIs, or cloud dependencies. Secret redaction is enabled by default.

---

## Quick Start

Run `loompack` directly without installing it globally:

```bash
npx loompack
```

This generates a `context.md` file containing your project's structured context.

## Installation

Install `loompack` globally using npm:

```bash
npm install -g loompack
```

Verify the installation:

```bash
loom --version
```

**Note:** If you encounter permission errors when installing global npm packages on macOS or Linux, configure a user-level npm prefix or use `npx loompack` instead of running npm with `sudo`.

---

## Why loompack?

Providing a codebase to an LLM often involves manually selecting files, copying content, and reconstructing relationships between different parts of a project.

This approach can result in missing cross-file context and unnecessary token consumption from lockfiles, build artifacts, generated files, and test-related noise.

`loompack` addresses this by collecting your project into a single, organized Markdown document that is ready to share with an LLM.

### Key Capabilities

- **Unified Codebase Context** — Combine relevant project files into a single Markdown document for debugging, refactoring, and code reviews.
- **Change-Aware Bundling** — Use `--diff` to generate context from files changed since `HEAD`.
- **Flexible File Selection** — Include or exclude specific files and directories using `--include` and `--exclude`.
- **Token Analysis** — Identify large files and potential token-heavy areas using `--stats`.
- **Directory Visualization** — Inspect the included project structure using `--tree`.
- **Automatic Secret Redaction** — Detect and redact common credential patterns before generating the output.

### Built for Local Workflows

`loompack` processes your codebase locally. It does not require an account, external server, paid API, or internet-based processing workflow.

Your project stays on your machine, and you remain in control of what gets shared.

---

## Usage

Run the following commands from your project directory:

| Command | Description |
|---|---|
| `loom` | Pack the entire project into `context.md` |
| `loom --diff` | Pack files changed since `HEAD` |
| `loom --stats` | Display the five largest files by estimated token count |
| `loom --tree` | Print the included directory structure |
| `loom -o review.md` | Generate the output using a custom filename |
| `loom --include "src/**"` | Include only files matching the specified pattern |
| `loom --exclude "**/*.test.js"` | Exclude files matching the specified pattern |

Running `loom` without arguments in an interactive terminal opens the interactive menu.

### Examples

**Generate project context**

```bash
loom
```

**Generate context for recent changes**

```bash
loom --diff
```

**Analyze token-heavy files**

```bash
loom --stats
```

**Preview the included directory structure**

```bash
loom --tree
```

**Generate a custom output file**

```bash
loom -o review.md
```

**Bundle a specific directory**

```bash
loom --include "src/**"
```

**Exclude test files**

```bash
loom --exclude "**/*.test.js"
```

---

## CLI Reference

| Flag / Command | Description |
|---|---|
| `loom` | Generate an LLM-ready Markdown bundle of the project |
| `--diff` | Include only files changed since `HEAD` |
| `--stats` | Display the five largest files by estimated token count |
| `--tree` | Print the included project file tree to stdout |
| `-o, --output <file>` | Specify the output file (default: `context.md`) |
| `--include <pattern>` | Include files matching a specified pattern (repeatable) |
| `--exclude <pattern>` | Exclude files matching a specified pattern (repeatable) |
| `--no-redact` | Disable automatic secret redaction |
| `-h, --help` | Display available commands and usage information |
| `-v, --version` | Display the installed version |

---

## Security & Privacy

Secret redaction is enabled by default to help prevent common credentials and sensitive values from appearing in generated context files.

However, redaction is heuristic and should not be treated as a complete security guarantee.

Before sharing your generated `context.md`, review its contents to ensure that no sensitive information has been exposed.

To disable automatic redaction:

```bash
loom --no-redact
```

Use this option with caution.

---

## Limitations & Considerations

- **Heuristic Secret Detection:** Redaction relies on pattern-based detection of common tokens, keys, and credential formats. Custom or uncommon secrets may not be detected. Always review the generated output before sharing.
- **Approximate Token Estimates:** Token counts are estimated using approximately four characters per token. Actual counts may vary depending on the tokenizer and LLM provider.
- **Git-Based Diff Detection:** The `--diff` option tracks committed and staged changes relative to `HEAD`. Untracked files are included during a full project pack but are not included in diff mode until they are added using `git add`.

---

## License

Distributed under the **MIT License**.

See [`LICENSE`](LICENSE) for the full license text.

---

<p align="center">
  <strong>loompack</strong><br/>
  <sub>Less manual context. More productive AI workflows.</sub>
</p>
