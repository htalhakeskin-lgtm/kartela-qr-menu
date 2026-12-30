/**
 * Writes the look sets of src/themes/sade/look-colors.ts into sade.css, between the two markers:
 * `pnpm sade:gorunum`. Run it after changing a colour; the conformance test fails when it is
 * forgotten (BR-TMA-002).
 */
import { readFileSync, writeFileSync } from "node:fs";

import { type LookColors, SADE_LOOK_COLORS } from "../src/themes/sade/look-colors";
import { SADE_LOOKS } from "../src/themes/sade/looks";

const FILE = "src/themes/sade/sade.css";
const START = "/* gorunumler:basla (pnpm sade:gorunum) */";
const END = "/* gorunumler:bitir */";
const FAMILY = {
  fraunces: "Sade Fraunces",
  barlow: "Sade Barlow",
  bricolage: "Sade Bricolage",
  playfair: "Sade Playfair",
} as const;

const css = (name: string) => `--${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
const colours = (set: LookColors["light"], indent = "  ") =>
  Object.entries(set)
    .map(([token, value]) => `${indent}${css(token)}: ${value};`)
    .join("\n");

const blocks = Object.entries(SADE_LOOK_COLORS).map(([name, look]) => {
  const { type, display } = SADE_LOOKS[name as keyof typeof SADE_LOOKS] as {
    type: string;
    display?: keyof typeof FAMILY;
  };
  const root = `:root[data-gorunum="${name}"]`;
  const [sm, md, lg, xl] = look.radius;
  const faces = [
    ...(type === "plex" ? [`  --sade-font: "Sade Plex";`] : []),
    ...(display ? [`  --sade-baslik: "${FAMILY[display]}";`] : []),
  ];
  return `${root} {
${[...faces, `  --radius-sm: ${sm};`, `  --radius-md: ${md};`, `  --radius-lg: ${lg};`, `  --radius-xl: ${xl};`].join("\n")}
${colours(look.light)}
}

${root}[data-renk="koyu"] {
${colours(look.dark)}
}

@media (prefers-color-scheme: dark) {
  ${root}:not([data-renk="acik"]) {
${colours(look.dark, "    ")}
  }
}`;
});

const source = readFileSync(FILE, "utf8");
const [from, to] = [source.indexOf(START), source.indexOf(END)];
if (from < 0 || to < from) throw new Error(`${FILE}: işaretler bulunamadı`);
writeFileSync(
  FILE,
  `${source.slice(0, from)}${START}\n${blocks.join("\n\n")}\n${source.slice(to)}`,
);
console.log(`${String(blocks.length)} görünüm yazıldı`);
