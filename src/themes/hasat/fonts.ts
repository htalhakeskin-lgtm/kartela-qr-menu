import localFont from "next/font/local";

/** Self-hosted Turkish subsets (SIL OFL, licences beside the files); only this theme loads them. */
const display = localFont({
  src: [{ path: "./fonts/hasat-newsreader-italic-tr.woff2", weight: "400 600", style: "normal" }],
  variable: "--tema-baslik",
  display: "swap",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

const text = localFont({
  src: [{ path: "./fonts/hasat-instrumentsans-tr.woff2", weight: "400 700", style: "normal" }],
  variable: "--tema-yazi",
  display: "swap",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

export const hasatFontClassName = `${display.variable} ${text.variable}`;
