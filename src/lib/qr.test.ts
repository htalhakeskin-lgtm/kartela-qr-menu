import QRCode from "qrcode";
import { describe, expect, it } from "vitest";

import { qrShape, qrSvgFile } from "./qr";

describe("REQ-028: QR drawn as a path", () => {
  it("has one square per dark module inside a 4-module quiet zone", () => {
    const text = "https://rakim.example/?b=M12";
    const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
    const dark = Array.from(modules.data).filter(Boolean).length;
    const shape = qrShape(text);
    expect(shape.size).toBe(modules.size + 8);
    expect(shape.path.match(/M/g)).toHaveLength(dark);
    expect(shape.path.startsWith("M4 4h1v1h-1z")).toBe(true); // finder pattern corner
  });

  it("makes a self-contained SVG file", () => {
    const svg = qrSvgFile("https://rakim.example/?b=M12");
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+"/);
    expect(svg).not.toMatch(/<script|href=/);
  });
});
