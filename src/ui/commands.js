export const MENU = [
  { label: "Pack the whole project", args: [] },
  { label: "Pack only changed files", args: ["--diff"] },
  { label: "Show top 5 largest files", args: ["--stats"] },
  { label: "Show the file tree", args: ["--tree"] },
  { label: "Quit", quit: true },
];

export const COMMANDS = [
  { usage: "", description: "Packs the whole project into llmready md file" },
  { usage: "--diff", description: "Pack only files changed since HEAD" },
  { usage: "--stats", description: "Print the top 5 largest files by estimated tokens" },
  { usage: "--tree", description: "Print the included file tree to stdout" },
  { usage: "-o, --output <file>", description: "Output path (default: context.md)" },
  { usage: "--include <pattern>", description: "Keep only matching paths (repeatable)" },
  { usage: "--exclude <pattern>", description: "Drop matching paths (repeatable)" },
  { usage: "--no-redact", description: "Disable secret redaction (use with care)" },
  { usage: "-h, --help", description: "Show this help" },
  { usage: "-v, --version", description: "Show the version" },
];