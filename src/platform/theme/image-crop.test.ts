import { describe, expect, it } from "vitest";

import { croppedImage } from "./image-crop";

const unsplash = "https://images.unsplash.com/photo-1602873520153-ec56ca3c205b";

describe("croppedImage", () => {
  it("cuts a portrait stock photo to the ratio at its focal point", () => {
    const result = croppedImage(
      { src: unsplash, width: 4000, height: 6000, focalX: 50, focalY: 62 },
      [4, 3],
    );
    expect(result.width).toBe(4000);
    expect(result.height).toBe(3000);
    const url = new URL(result.src);
    expect(Object.fromEntries(url.searchParams)).toEqual({
      fit: "crop",
      crop: "focalpoint",
      ar: "4:3",
      "fp-x": "0.5",
      "fp-y": "0.62",
    });
  });

  it("cuts a landscape photo for a portrait frame when both directions are asked for", () => {
    const wide = { src: unsplash, width: 6000, height: 4000, focalX: 40, focalY: 50 };
    const result = croppedImage(wide, [4, 5], true);
    expect(result).toMatchObject({ width: 3200, height: 4000 });
    expect(new URL(result.src).searchParams.get("ar")).toBe("4:5");
  });

  it("leaves a source already wider than the ratio, and uploads, alone", () => {
    const wide = { src: unsplash, width: 5616, height: 3744, focalX: 50, focalY: 50 };
    expect(croppedImage(wide, [4, 3])).toEqual({ src: unsplash, width: 5616, height: 3744 });
    const upload = {
      src: "/api/medya/a/b/1600.webp",
      width: 1200,
      height: 1600,
      focalX: 50,
      focalY: 50,
    };
    expect(croppedImage(upload, [4, 3]).src).toBe(upload.src);
  });
});
