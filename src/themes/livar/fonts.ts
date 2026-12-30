import localFont from "next/font/local";

/** Self-hosted Turkish subsets (SIL OFL, licences beside the files); only this theme loads them. */
const display = localFont({
  src: [{ path: "./fonts/livar-bigshouldersdisplay-tr.woff2", weight: "700 900", style: "normal" }],
  variable: "--tema-baslik",
  display: "swap",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

const text = localFont({
  src: [{ path: "./fonts/livar-archivo-tr.woff2", weight: "400 700", style: "normal" }],
  variable: "--tema-yazi",
  display: "swap",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

export const livarFontClassName = `${display.variable} ${text.variable}`;
