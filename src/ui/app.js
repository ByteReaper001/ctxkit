import React, { useEffect, useState } from "react";
import { render, Box, Text, useApp, useInput } from "ink";
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { Banner } from "./banner.js";
import { COMMANDS, MENU } from "./commands.js";

const h = React.createElement;
const execFileAsync = promisify(execFile);
const BIN = fileURLToPath(new URL("../../bin/morph.js", import.meta.url));
const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../package.json", import.meta.url)), "utf8")
);
const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

function Spinner({ label }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 80);
    return () => clearInterval(timer);
  }, []);
  return h(Text, { color: "cyan" }, `${FRAMES[frame]} ${label}`);
}

function MenuRow({ label, active }) {
  return h(
    Text,
    { color: active ? "cyan" : undefined, bold: active },
    `${active ? "▶" : " "} ${label}`
  );
}

function CommandRow({ usage, description }) {
  return h(Text, null,
    h(Text, { color: "green" }, `  morph ${usage.padEnd(24)}`),
    h(Text, { dimColor: true }, `--- ${description}`));
}

function ResultBox({ ok, text }) {
  return h(Box, {
    marginTop: 1,
    borderStyle: "round",
    borderColor: ok ? "green" : "red",
    paddingX: 1,
    flexDirection: "column",
  }, h(Text, null, text || "(no output)"));
}

function App() {
  const { exit } = useApp();
  const [selected, setSelected] = useState(0);
  const [busy, setBusy] = useState(null);
  const [result, setResult] = useState(null);

  useInput(async (input, key) => {
    if (busy) return;

    if (key.upArrow) {
      setSelected((s) => (s - 1 + MENU.length) % MENU.length);
      return;
    }
    if (key.downArrow) {
      setSelected((s) => (s + 1) % MENU.length);
      return;
    }
    if (input === "q" || key.escape) {
      exit();
      return;
    }
    if (key.return) {
      const item = MENU[selected];
      if (item.quit) {
        exit();
        return;
      }
      setBusy(item.label);
      setResult(null);
      try {
        // Run the real CLI as a child process. Its output is piped, so it packs
        // instead of opening this menu again.
        const { stdout, stderr } = await execFileAsync(
          process.execPath,
          [BIN, ...item.args],
          { cwd: process.cwd() }
        );
        setResult({ ok: true, text: (stdout + stderr).trim() });
      } catch (err) {
        setResult({ ok: false, text: String(err.stderr || err.message || "Failed").trim() });
      }
      setBusy(null);
    }
  });

  return h(Box, { flexDirection: "column", paddingX: 2, paddingY: 1 },
    h(Banner, { version: pkg.version }),

    h(Box, { flexDirection: "column", marginTop: 1 },
      h(Text, { bold: true, color: "yellow" }, "What do you want to do with this project?"),
      ...MENU.map((item, i) =>
        h(MenuRow, { key: item.label, label: item.label, active: i === selected })
      )),

    busy ? h(Box, { marginTop: 1 }, h(Spinner, { label: `${busy}...` })) : null,
    result ? h(ResultBox, result) : null,

    h(Box, { flexDirection: "column", marginTop: 1 },
      h(Text, { bold: true, color: "yellow" }, "Commands"),
      ...COMMANDS.map((c) => h(CommandRow, { key: c.usage, ...c }))),

    h(Box, { marginTop: 1 },
      h(Text, { dimColor: true }, "↑↓ navigate · ↵ run · q quit")));
}

export async function launchUI() {
  const app = render(h(App));
  await app.waitUntilExit();
}