import localFont from "next/font/local";

/** Self-hosted Turkish subsets (SIL OFL, licences beside the files); only this theme loads them. */
const display = localFont({
  src: [{ path: "./fonts/makam-rozhaone-tr.woff2", weight: "400", style: "normal" }],
  variable: "--tema-baslik",
  display: "swap",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

const text = localFont({
  src: [{ path: "./fonts/makam-mulish-tr.woff2", weight: "400 800", style: "normal" }],
  variable: "--tema-yazi",
  display: "swap",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

export const makamFontClassName = `${display.variable} ${text.variable}`;
