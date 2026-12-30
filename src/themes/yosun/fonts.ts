import localFont from "next/font/local";

/** Self-hosted Turkish subsets (SIL OFL, licences beside the files); only this theme loads them. */
const text = localFont({
  src: [{ path: "./fonts/yosun-hankengrotesk-tr.woff2", weight: "200 700", style: "normal" }],
  variable: "--tema-yazi",
  display: "swap",
  fallback: ["system-ui", "Arial", "sans-serif"],
});

export const yosunFontClassName = text.variable;
