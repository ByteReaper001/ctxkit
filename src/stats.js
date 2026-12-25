export function printStats(results, { top = 5 } = {}) {
  const total = results.reduce((sum, r) => sum + r.tokens, 0);
  const largest = [...results]
    .sort((a, b) => b.tokens - a.tokens)
    .slice(0, top);

  const width = String(largest[0]?.tokens ?? 0).length;
  const lines = [
    `Estimated tokens (approximate, ~4 chars/token): ${total.toLocaleString("en-US")} across ${results.length} files`,
    "",
    `Top ${Math.min(top, results.length)} largest files:`,
    ...largest.map(
      (r) => `  ${String(r.tokens).padStart(width)}  ${r.path}`
    ),
  ];

  process.stdout.write(lines.join("\n") + "\n");
}