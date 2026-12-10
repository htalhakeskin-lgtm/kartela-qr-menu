import { describe, expect, it } from "vitest";

import { sniffImage, variantFor, variantWidths } from "./image-variants";

const bytes = (...parts: (number[] | string)[]) =>
  new Uint8Array(
    parts.flatMap((part) =>
      typeof part === "string" ? Array.from(part, (c) => c.charCodeAt(0)) : part,
    ),
  );

describe("BR-MDY-001: uploads are recognised by their bytes", () => {
  it("knows JPEG, PNG, WebP and AVIF", () => {
    expect(sniffImage(bytes([0xff, 0xd8, 0xff, 0xe0], "JFIF\0\0\0\0"))).toBe("jpeg");
    expect(sniffImage(bytes([0x89], "PNG", [0x0d, 0x0a, 0x1a, 0x0a], "IHDR"))).toBe("png");
    expect(sniffImage(bytes("RIFF", [0, 0, 0, 0], "WEBPVP8 "))).toBe("webp");
    expect(sniffImage(bytes([0, 0, 0, 28], "ftypavif", [0, 0, 0, 0]))).toBe("avif");
  });

  it("refuses everything else, whatever the name says", () => {
    expect(sniffImage(bytes("GIF89a", [0, 0, 0, 0, 0, 0]))).toBeNull();
    expect(sniffImage(bytes("%PDF-1.7", [0, 0, 0, 0]))).toBeNull();
    expect(sniffImage(bytes("<svg xmlns=", [0]))).toBeNull();
    expect(sniffImage(bytes([0, 0, 0, 28], "ftypheic", [0, 0, 0, 0]))).toBeNull();
    expect(sniffImage(bytes([0xff, 0xd8]))).toBeNull();
  });
});

describe("REQ-025: variants are never wider than the photo", () => {
  it("keeps the standard widths up to the photo's own", () => {
    expect(variantWidths(4000)).toEqual([640, 960, 1280, 1920, 2560]);
    expect(variantWidths(1500)).toEqual([640, 960, 1280]);
    expect(variantWidths(500)).toEqual([500]);
  });

  it("serves the narrowest variant that covers the request", () => {
    expect(variantFor(300, 2560)).toBe(640);
    expect(variantFor(1000, 2560)).toBe(1280);
    expect(variantFor(3840, 2560)).toBe(2560);
    expect(variantFor(1000, 960)).toBe(960);
  });
});
