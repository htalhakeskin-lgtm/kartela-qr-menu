import { describe, expect, it } from "vitest";

import imageLoader from "./image-loader";

describe("image loader: panel uploads (D-28)", () => {
  const folder = "0190f000-0000-7000-8000-000000000001/0190f000-0000-7000-8000-000000000002";

  it("serves the narrowest stored variant that covers the request", () => {
    expect(
      imageLoader({
        src: `https://abc123.public.blob.vercel-storage.com/${folder}/2560.webp`,
        width: 750,
      }),
    ).toBe(`https://abc123.public.blob.vercel-storage.com/${folder}/960.webp`);
    expect(imageLoader({ src: `/api/medya/${folder}/1280.webp`, width: 3840 })).toBe(
      `/api/medya/${folder}/1280.webp`,
    );
  });

  it("serves the platform's showcase shots from the same ladder (D-38)", () => {
    expect(imageLoader({ src: "/vitrin/rakim-gunduz/960.webp", width: 640 })).toBe(
      "/vitrin/rakim-gunduz/640.webp",
    );
    expect(imageLoader({ src: "/vitrin/rakim-gunduz/960.webp", width: 828 })).toBe(
      "/vitrin/rakim-gunduz/960.webp",
    );
  });

  it("leaves other addresses alone", () => {
    expect(imageLoader({ src: "/og/platform.png", width: 640 })).toBe("/og/platform.png");
    expect(imageLoader({ src: `https://evil.example.com/${folder}/2560.webp`, width: 640 })).toBe(
      `https://evil.example.com/${folder}/2560.webp`,
    );
  });
});
