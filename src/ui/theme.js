import React from "react";
import { Text } from "ink";

const h = React.createElement;

export const PALETTE = {
  logo: ["#A78BFA"],
  title: ["#34D399"],
  ctx: ["#FB7185"],
  tagline: ["#F472B6"],
  description: "#94A3B8",
  accent: "#34D399",
  command: "#A7F3D0",
  ok: "#34D399",
  error: "#FB7185",
};

// Solid-colour text. Extra props from older calls are ignored.
export const GradientText = React.memo(function GradientText({
  text,
  from,
  bold = false,
}) {
  return h(Text, { color: from, bold }, text);
});