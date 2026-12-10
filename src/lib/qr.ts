import QRCode from "qrcode";

/**
 * A QR code as one SVG path (REQ-028): drawn by React from the module matrix, so no markup string
 * is injected into the page. Error correction M survives a worn or creased card; the quiet zone
 * (4 modules) is part of the view box.
 */
export type QrShape = { size: number; path: string };

const QUIET = 4;

export function qrShape(text: string): QrShape {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
  const parts: string[] = [];
  for (let y = 0; y < modules.size; y += 1) {
    for (let x = 0; x < modules.size; x += 1) {
      if (modules.get(y, x)) parts.push(`M${String(x + QUIET)} ${String(y + QUIET)}h1v1h-1z`);
    }
  }
  return { size: modules.size + QUIET * 2, path: parts.join("") };
}

/** The same code as a standalone SVG file, for a download link (no script, no external refs). */
export function qrSvgFile(text: string): string {
  const { size, path } = qrShape(text);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(size)} ${String(size)}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
}
