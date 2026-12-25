import React from "react";
import { Text } from "ink";

const h = React.createElement;

export const PALETTE = {
  title: ["#00E5FF", "#7C4DFF"],
  ctx: ["#FFD60A", "#FF6B6B"],
  logo: ["#00E5FF", "#7C4DFF"],
  tagline: ["#00E5FF", "#FF6B6B"],
  accent: "#00E5FF",
  command: "#69F0AE",
  ok: "#69F0AE",
  error: "#FF5252",
};

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mix(from, to, t) {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
}

// Colors each character along a diagonal: down the rows and across the columns.
export function GradientText({ text, from, to, bold = false, row = 0, rows = 1 }) {
  const chars = [...text];
  const last = Math.max(chars.length - 1, 1);
  return h(
    Text,
    { bold },
    ...chars.map((ch, x) => {
      const t =
        rows > 1
          ? (row / (rows - 1)) * 0.5 + (x / last) * 0.5
          : x / last;
      return h(Text, { key: x, color: mix(from, to, t) }, ch);
    })
  );
}