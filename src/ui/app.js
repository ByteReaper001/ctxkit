import React, { useEffect, useState } from "react";
import { render, Box, Text, useApp, useInput } from "ink";
import { execFile } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { MemoBanner, ART_ROWS } from "./banner.js";
import { COMMANDS, MENU } from "./commands.js";
import { GradientText, PALETTE } from "./theme.js";

const h = React.createElement;
const execFileAsync = promisify(execFile);
const BIN = fileURLToPath(new URL("../../bin/loom.js", import.meta.url));
const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL("../../package.json", import.meta.url)), "utf8")
);
const FRAMES = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

// Splits a typed line into arguments, keeping quoted patterns together.
function tokenize(line) {
  const out = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m;
  while ((m = re.exec(line)) !== null) out.push(m[1] ?? m[2] ?? m[3]);
  return out;
}

// Reveals one banner row per tick for the opening animation.
function useReveal(steps) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (shown >= steps) return undefined;
    const t = setTimeout(() => setShown((s) => s + 1), 80);
    return () => clearTimeout(t);
  }, [shown, steps]);
  return shown;
}

function Spinner({ label }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setFrame((f) => (f + 1) % FRAMES.length), 80);
    return () => clearInterval(timer);
  }, []);
  return h(Text, { color: PALETTE.accent }, `${FRAMES[frame]} ${label}`);
}

function MenuRow({ label, active }) {
  return h(
    Text,
    { color: active ? PALETTE.accent : undefined, bold: active },
    `${active ? "▶" : " "} ${label}`
  );
}

function CommandRow({ usage, description }) {
  return h(
    Text,
    null,
    h(Text, { color: PALETTE.command }, `  loom ${usage.padEnd(22)}`),
    h(Text, { dimColor: true }, `--- ${description}`)
  );
}

function ResultBox({ ok, text }) {
  return h(
    Box,
    {
      marginTop: 1,
      borderStyle: "round",
      borderColor: ok ? PALETTE.ok : PALETTE.error,
      paddingX: 1,
      flexDirection: "column",
    },
    h(Text, null, text || "(no output)")
  );
}

function App() {
  const { exit } = useApp();
  const revealed = useReveal(ART_ROWS);
  const [selected, setSelected] = useState(0);
  const [buffer, setBuffer] = useState("");
  const [busy, setBusy] = useState(null);
  const [result, setResult] = useState(null);

  // Ink redraws the whole screen when content is taller than the window,
  // which is what causes the flicker. Show the full command list only when
  // the window is tall enough to hold everything.
  const rows = process.stdout.rows ?? 60;
  const showCommands = rows >= 56;

  async function runArgs(label, args) {
    setBusy(label);
    setResult(null);
    try {
      const { stdout, stderr } = await execFileAsync(
        process.execPath,
        [BIN, ...args],
        { cwd: process.cwd() }
      );
      setResult({ ok: true, text: (stdout + stderr).trim() });
    } catch (err) {
      setResult({
        ok: false,
        text: String(err.stderr || err.stdout || err.message).trim(),
      });
    }
    setBusy(null);
  }

  function submit() {
    const typed = buffer.trim();

    if (!typed) {
      const item = MENU[selected];
      if (item.quit) return exit();
      return runArgs(item.label, item.args);
    }

    const tokens = tokenize(typed);
    if (tokens[0] === "loom") tokens.shift();
    const first = tokens[0];
    setBuffer("");

    if (first === "exit" || first === "quit") return exit();
    if (first === "clear") {
      setResult(null);
      return undefined;
    }
    return runArgs(`loom ${tokens.join(" ")}`, tokens);
  }

  useInput((input, key) => {
    if (busy) return;

    if (key.upArrow) {
      setSelected((s) => (s - 1 + MENU.length) % MENU.length);
      return;
    }
    if (key.downArrow) {
      setSelected((s) => (s + 1) % MENU.length);
      return;
    }
    if (key.tab) {
      setBuffer(MENU[selected].args?.join(" ") ?? "");
      return;
    }
    if (key.escape) {
      setBuffer("");
      return;
    }
    if (key.return) {
      submit();
      return;
    }
    if (key.backspace || key.delete) {
      setBuffer((b) => b.slice(0, -1));
      return;
    }
    if (input && !key.ctrl && !key.meta) {
      setBuffer((b) => b + input);
    }
  });

  return h(
    Box,
    { flexDirection: "column", paddingX: 2 },

    h(MemoBanner, { version: pkg.version, revealed }),

    h(
      Box,
      { flexDirection: "column", marginTop: 1 },
      h(GradientText, {
        text: "What do you want to do with this project?",
        from: PALETTE.accent,
        to: PALETTE.title[1],
        bold: true,
      }),
      ...MENU.map((item, i) =>
        h(MenuRow, { key: item.label, label: item.label, active: i === selected })
      )
    ),

    busy ? h(Box, { marginTop: 1 }, h(Spinner, { label: `${busy}...` })) : null,
    result ? h(ResultBox, result) : null,

    showCommands
      ? h(
          Box,
          { flexDirection: "column", marginTop: 1 },
          h(GradientText, {
            text: "Commands",
            from: PALETTE.accent,
            to: PALETTE.title[1],
            bold: true,
          }),
          ...COMMANDS.map((c) => h(CommandRow, { key: c.usage, ...c }))
        )
      : h(
          Text,
          { dimColor: true },
          "Window is short: enlarge it to see all commands."
        ),

    h(
      Box,
      {
        marginTop: 1,
        borderStyle: "round",
        borderColor: PALETTE.accent,
        paddingX: 1,
      },
      h(
        Text,
        null,
        h(Text, { color: PALETTE.accent, bold: true }, "loom ❯ "),
        h(Text, null, buffer),
        h(Text, { color: PALETTE.accent }, "▌")
      )
    ),

    h(
      Text,
      { dimColor: true },
      "↑↓ choose · Tab fill · ↵ run · Esc clear · type exit to quit"
    )
  );
}

export async function launchUI() {
  const app = render(h(App));
  await app.waitUntilExit();
}