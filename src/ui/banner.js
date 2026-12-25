import React from "react";
import { Box, Text } from "ink";

const h = React.createElement;

const MORPH = [
  "███╗   ███╗ ██████╗ ██████╗ ██████╗ ██╗  ██╗",
  "████╗ ████║██╔═══██╗██╔══██╗██╔══██╗██║  ██║",
  "██╔████╔██║██║   ██║██████╔╝██████╔╝███████║",
  "██║╚██╔╝██║██║   ██║██╔══██╗██╔═══╝ ██╔══██║",
  "██║ ╚═╝ ██║╚██████╔╝██║  ██║██║     ██║  ██║",
  "╚═╝     ╚═╝ ╚═════╝ ╚═╝  ╚═╝╚═╝     ╚═╝  ╚═╝",
];

const CTX = [
  " ██████╗████████╗██╗  ██╗",
  "██╔════╝╚══██╔══╝╚██╗██╔╝",
  "██║        ██║    ╚███╔╝ ",
  "██║        ██║    ██╔██╗ ",
  "╚██████╗   ██║   ██╔╝ ██╗",
  " ╚═════╝   ╚═╝   ╚═╝  ╚═╝",
];

export function Banner({ version }) {
  return h(Box, { flexDirection: "column" },
    h(Box, { flexDirection: "column", marginBottom: 1 },
      h(Text, { color: "cyan" }, "  ╭─────╮"),
      h(Text, null,
        h(Text, { color: "cyan" }, "  │ "),
        h(Text, { color: "yellow", bold: true }, "</>"),
        h(Text, { color: "cyan" }, " │"),
        h(Text, { color: "green" }, "━━▶ "),
        h(Text, { color: "white" }, ".md")),
      h(Text, { color: "cyan" }, "  ╰─────╯")),
    h(Box, null,
      h(Text, { color: "cyan", bold: true }, MORPH.join("\n")),
      h(Box, { marginLeft: 1 },
        h(Text, { color: "yellow", bold: true }, CTX.join("\n")))),
    h(Box, { marginTop: 1, flexDirection: "column" },
      h(Text, { color: "white" }, "Local-first CLI that turns your codebase into LLM-ready context"),
      h(Text, { dimColor: true }, `v${version} · runs offline · no accounts · redacts secrets`)));
}