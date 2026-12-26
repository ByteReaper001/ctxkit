import React from "react";
import { Box, Text } from "ink";
import { GradientText, PALETTE } from "./theme.js";

const h = React.createElement;

export const ART_ROWS = 6;

const LOOM = [
  "██╗      ██████╗  ██████╗ ███╗   ███╗",
  "██║     ██╔═══██╗██╔═══██╗████╗ ████║",
  "██║     ██║   ██║██║   ██║██╔████╔██║",
  "██║     ██║   ██║██║   ██║██║╚██╔╝██║",
  "███████╗╚██████╔╝╚██████╔╝██║ ╚═╝ ██║",
  "╚══════╝ ╚═════╝  ╚═════╝ ╚═╝     ╚═╝",
];

const PACK = [
  "██████╗  █████╗  ██████╗██╗  ██╗",
  "██╔══██╗██╔══██╗██╔════╝██║ ██╔╝",
  "██████╔╝███████║██║     █████╔╝ ",
  "██╔═══╝ ██╔══██║██║     ██╔═██╗ ",
  "██║     ██║  ██║╚██████╗██║  ██╗",
  "╚═╝     ╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝",
];

// Your logo, kept exactly as designed.
const LOGO = [
  "╭───────────╮   ╻   ╭─╮ ╭─╮ ┌┬┐   ╭─╮ ╭─╮ ╭─╮ | /",
  " │  ◈  ─  ◈  │   │   │ │ │ │ │││   ├─╯ ├─┤ │   |<",
  " ├───────────┤   ╰── ╰─╯ ╰─╯ ┴ ┴   ╵   ╵ ╵ ╰─╯ | \\",
  " ╰─╲╱╲╱╲╱╲╱──╯",
];

function Banner({ version, revealed = ART_ROWS }) {
  const taglineShown = revealed >= ART_ROWS;

  return h(
    Box,
    { flexDirection: "column" },

    h(
      Box,
      { flexDirection: "column", marginBottom: 1 },
      ...LOGO.map((line, i) =>
        h(GradientText, { key: `logo${i}`, text: line, from: PALETTE.logo[0] })
      )
    ),

    ...LOOM.map((line, i) =>
      i < revealed
        ? h(
            Box,
            { key: `art${i}` },
            h(GradientText, {
              text: line,
              from: PALETTE.title[0],
              bold: true,
            }),
            h(Text, null, "  "),
            h(GradientText, {
              text: PACK[i],
              from: PALETTE.ctx[0],
              bold: true,
            })
          )
        : null
    ),

    taglineShown
      ? h(
          Box,
          { flexDirection: "column", marginTop: 1 },
          h(GradientText, {
            text: `v${version} . Local-First . Zero-Config. Redacts credentials`,
            from: PALETTE.tagline[0],
          }),
          h(Text, { color: PALETTE.description }, "Local-first CLI that turns your codebase into LLM-ready context")
        )
      : null
  );
}

export const MemoBanner = React.memo(Banner);