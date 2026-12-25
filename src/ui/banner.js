import React from "react";
import { Box, Text } from "ink";
import { GradientText, PALETTE } from "./theme.js";

const h = React.createElement;

export const ART_ROWS = 6;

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

// The logo: a morph glyph that turns code into a markdown file.
const LOGO = [
  "   ╭───────╮",
  " ──┤ ◆ ▶ ◆ ├──▶ .md",
  "   ╰───────╯",
];

export function Banner({ version, revealed = ART_ROWS }) {
  const taglineShown = revealed >= ART_ROWS;

  return h(
    Box,
    { flexDirection: "column" },

    h(
      Box,
      { flexDirection: "column", marginBottom: 1 },
      ...LOGO.map((line, i) =>
        h(GradientText, {
          key: `logo${i}`,
          text: line,
          from: PALETTE.logo[0],
          to: PALETTE.logo[1],
          row: i,
          rows: LOGO.length,
        })
      )
    ),

    ...MORPH.map((line, i) =>
      i < revealed
        ? h(
            Box,
            { key: `art${i}` },
            h(GradientText, {
              text: line,
              from: PALETTE.title[0],
              to: PALETTE.title[1],
              row: i,
              rows: ART_ROWS,
              bold: true,
            }),
            h(Text, null, "  "),
            h(GradientText, {
              text: CTX[i],
              from: PALETTE.ctx[0],
              to: PALETTE.ctx[1],
              row: i,
              rows: ART_ROWS,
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
            to: PALETTE.tagline[1],
          }),
          h(
            Text,
            { color: "white" },
            "Local-first CLI that turns your codebase into LLM-ready context"
          )
        )
      : null
  );
}