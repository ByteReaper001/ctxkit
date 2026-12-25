import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { redact } from "./redact.js";
import { estimateTokens } from "./tokens.js";
import { printStats } from "./stats.js";

const EXT_LANG = {
  js: "javascript", mjs: "javascript", cjs: "javascript", ts: "typescript", tsx: "tsx", jsx: "jsx",
  py: "python", java: "java", go: "go", rs: "rust", rb: "ruby", php: "php", cs: "csharp",
  c: "c", h: "c", cpp: "cpp", hpp: "cpp", sh: "bash", ps1: "powershell", html: "html",
  css: "css", scss: "scss", json: "json", yml: "yaml", yaml: "yaml", toml: "toml",
  md: "markdown", xml: "xml", sql: "sql", dockerfile: "dockerfile",
};

function languageFor(file) {
  const name = file.split("/").pop().toLowerCase();
  if (name === "dockerfile") return "dockerfile";
  const ext = name.includes(".") ? name.split(".").pop() : "";
  return EXT_LANG[ext] ?? "";
}

// Pick a fence longer than any backtick run inside the content, so code with ``` can't break the Markdown.
function fenceFor(content) {
  const longest = (content.match(/`+/g) ?? []).reduce((max, run) => Math.max(max, run.length), 0);
  return "`".repeat(Math.max(3, longest + 1));
}

export function buildTree(files) {
  const root = {};
  for (const file of files) {
    let node = root;
    for (const part of file.split("/")) {
      node[part] ??= {};
      node = node[part];
    }
  }
  return root;
}

function renderTree(node, prefix = "") {
  const names = Object.keys(node).sort((a, b) => {
    const aIsDir = Object.keys(node[a]).length > 0;
    const bIsDir = Object.keys(node[b]).length > 0;
    if (aIsDir !== bIsDir) return aIsDir ? -1 : 1;
    return a.localeCompare(b);
  });

  const lines = [];
  names.forEach((name, i) => {
    const last = i === names.length - 1;
    lines.push(`${prefix}${last ? "└── " : "├── "}${name}`);
    const children = node[name];
    if (Object.keys(children).length > 0) {
      lines.push(...renderTree(children, prefix + (last ? "    " : "│   ")));
    }
  });
  return lines;
}

export async function renderContext(files, options = {}, root = process.cwd()) {
  const tree = renderTree(buildTree(files)).join("\n");

  if (options.tree) {
    process.stdout.write(tree + "\n");
  }

  // One read per file: redact (unless disabled), then count tokens on exactly what gets written.
  const results = [];
  for (const file of files) {
    const raw = await readFile(join(root, file), "utf8");
    const content = options.redact === false ? raw : redact(raw).content;
    results.push({ path: file, content, tokens: estimateTokens(content) });
  }

  const sections = results.map(({ path, content }) => {
    const fence = fenceFor(content);
    const lang = languageFor(path);
    return `## \`${path}\`\n\n${fence}${lang}\n${content}\n${fence}\n`;
  });

  const output = options.output ?? "context.md";
  const markdown = [
    `# Project context`,
    ``,
    `## Directory tree`,
    ``,
    "```",
    tree,
    "```",
    ``,
    `## Files (${results.length})`,
    ``,
    ...sections,
  ].join("\n");

  await writeFile(join(root, output), markdown, "utf8");
  console.log(`Wrote ${output} (${results.length} files)`);

  if (options.stats) {
    printStats(results);
  }
}