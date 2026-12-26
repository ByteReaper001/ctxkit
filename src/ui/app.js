import React, { useEffect, useState } from "react";
import { render, Box, Text, Static, useApp, useInput } from "ink";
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

// Printed once into the terminal history. Full output, no cut-off.
function ResultBox({ ok, label, text }) {
  return h(
    Box,
    {
      flexDirection: "column",
      marginTop: 1,
      borderStyle: "round",
      borderColor: ok ? PALETTE.ok : PALETTE.error,
      paddingX: 1,
    },
    h(Text, { bold: true, color: ok ? PALETTE.ok : PALETTE.error }, `▸ ${label}`),
    h(Text, null, text || "(no output)")
  );
}

function App() {
  const { exit } = useApp();
  const revealed = useReveal(ART_ROWS);
  const bannerDone = revealed >= ART_ROWS;
  const [selected, setSelected] = useState(0);
  const [buffer, setBuffer] = useState("");
  const [busy, setBusy] = useState(null);
  const [log, setLog] = useState([]);

  // Static items print once, in order: banner first, then each result.
  // The menu is the only part that redraws, and it always sits at the bottom.
  const feed = bannerDone
    ? [{ id: "banner", kind: "banner" }, ...log.map((e) => ({ ...e, kind: "result" }))]
    : [];

  async function runArgs(label, args) {
    setBusy(label);
    let entry;
    try {
      const { stdout, stderr } = await execFileAsync(
        process.execPath,
        [BIN, ...args],
        { cwd: process.cwd(), maxBuffer: 50 * 1024 * 1024 }
      );
      entry = { ok: true, text: (stdout + stderr).trimEnd() };
    } catch (err) {
      entry = {
        ok: false,
        text: String(err.stderr || err.stdout || err.message).trimEnd(),
      };
    }
    setLog((prev) => [...prev, { id: `${Date.now()}-${prev.length}`, label, ...entry }]);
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
      setLog([]);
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

    h(Static, { items: feed }, (item) =>
      item.kind === "banner"
        ? h(Box, { key: "banner", flexDirection: "column" },
            h(MemoBanner, { version: pkg.version, revealed: ART_ROWS }))
        : h(ResultBox, { key: item.id, ok: item.ok, label: item.label, text: item.text })
    ),

    bannerDone
      ? null
      : h(MemoBanner, { version: pkg.version, revealed }),

    h(
      Box,
      { flexDirection: "column", marginTop: 1 },
      h(GradientText, {
        text: "What do you want to do with this project?",
        from: PALETTE.accent,
        bold: true,
      }),
      ...MENU.map((item, i) =>
        h(MenuRow, { key: item.label, label: item.label, active: i === selected })
      )
    ),

    h(
      Box,
      { flexDirection: "column", marginTop: 1 },
      h(GradientText, {
        text: "Commands",
        from: PALETTE.accent,
        bold: true,
      }),
      ...COMMANDS.map((c) => h(CommandRow, { key: c.usage, ...c }))
    ),

    busy ? h(Box, { marginTop: 1 }, h(Spinner, { label: `${busy}...` })) : null,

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