import { existsSync } from "node:fs";

import {
  getRewrittenUrl,
  unstable_getResponseFromNextConfig,
} from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";

import nextConfig from "../../../next.config";
import { THEMES } from "./registry-schema";

/**
 * REQ-001, BR-KRC-004: the host rewrites of the real next.config.ts, evaluated by Next.js' own
 * routing helper (no server). The helper returns the FIRST matching rewrite and ignores the
 * filesystem; Next.js chains beforeFiles rewrites. The rules are ordered so both agree, and the
 * e2e spec (tests/e2e/tenant.spec.ts) checks the real chain on a running server.
 */
async function route(url: string, init: { cookies?: Record<string, string> } = {}) {
  const response = await unstable_getResponseFromNextConfig({
    url,
    nextConfig,
    cookies: init.cookies ?? {},
  });
  const rewritten = getRewrittenUrl(response);
  return rewritten ? new URL(rewritten).pathname + new URL(rewritten).search : null;
}

describe("tenant routing by host (ADR-0002 v2)", () => {
  it("a venue domain opens the venue's theme tree", async () => {
    expect(await route("https://rakim-kahve.vercel.app/")).toBe("/tema-rakim/rakim/tr/ana-sayfa");
    expect(await route("https://rakim-kahve.vercel.app/urun/latte")).toBe(
      "/tema-rakim/rakim/tr/urun/latte",
    );
  });

  it("{slug}.localhost works locally, and a ready-made theme is shared", async () => {
    expect(await route("http://rakim.localhost:3020/menu")).toBe("/tema-rakim/rakim/tr");
    expect(await route("http://ornek.localhost:3020/")).toBe("/tema-sade/ornek/tr");
  });

  it("non-default locales get their prefix, the default does not", async () => {
    expect(await route("http://ornek.localhost:3020/ar")).toBe("/tema-sade/ornek/ar");
    expect(await route("http://ornek.localhost:3020/en/kesfet")).toBe("/tema-sade/ornek/en/kesfet");
  });

  it("robots.txt, sitemap.xml and the manifest come from the venue's tree", async () => {
    expect(await route("https://rakim-kahve.vercel.app/robots.txt")).toBe(
      "/tema-rakim/rakim/robots.txt",
    );
    expect(await route("http://ornek.localhost:3020/sitemap.xml")).toBe(
      "/tema-sade/ornek/site-haritasi",
    );
    expect(await route("http://rakim.localhost:3020/manifest.webmanifest")).toBe(
      "/tema-rakim/rakim/manifest.webmanifest",
    );
  });

  it("a venue file route is never a Next.js metadata route (its [mekan] param is kept)", async () => {
    // Regression: a folder named sitemap.xml is Next.js' sitemap convention; the build registered it
    // as /tema-rakim/-/sitemap.xml, so on Vercel /sitemap.xml fell through to the [dil] page (500).
    for (const file of ["robots.txt", "sitemap.xml", "manifest.webmanifest"]) {
      const destination = await route(`https://rakim-kahve.vercel.app/${file}`);
      expect(destination, file).toMatch(/^\/tema-rakim\/rakim\/[^/]+$/);
      expect(destination, file).not.toMatch(/\/sitemap(?:\.xml)?$/);
      const folder = destination?.split("/").at(-1) ?? "";
      for (const theme of THEMES) {
        expect(
          existsSync(`src/app/tema-${theme}/[mekan]/${folder}/route.ts`),
          `${theme}/${folder}`,
        ).toBe(true);
      }
    }
  });

  it("assets and API calls are never rewritten on a venue host", async () => {
    expect(await route("https://rakim-kahve.vercel.app/_next/static/chunks/a.js")).toBeNull();
    // K-62: a ready-made theme's self-hosted faces come from public/fonts on every venue host.
    expect(
      await route("https://kepce-lokanta.vercel.app/fonts/sade/plex-sans-tr.woff2"),
    ).toBeNull();
    expect(await route("https://rakim-kahve.vercel.app/api/health")).toBeNull();
  });

  it("BR-KRC-004: an internal /tema-* path requested directly answers 404", async () => {
    for (const url of [
      "https://rakim-kahve.vercel.app/tema-rakim/rakim/tr",
      "http://localhost:3020/tema-sade/ornek/tr",
    ]) {
      expect(await route(url), url).not.toMatch(/^\/tema-/);
    }
    expect(await route("http://localhost:3020/tema-rakim/rakim/tr")).toBe("/bilinmeyen-alan-adi");
  });

  it("the theme's metadata images (icon, share image) stay reachable under /tema-*", async () => {
    // Next.js serves a theme tree's icon.svg at /tema-rakim/-/-/icon.svg?…: the page links it, so
    // the internal-path block must let it through (found by Lighthouse: favicon 404 in console).
    for (const url of [
      "http://rakim.localhost:3020/tema-rakim/-/-/icon.svg?icon.01jdqqmj2tlg7.svg",
      "https://rakim-kahve.vercel.app/tema-rakim/rakim/tr/opengraph-image-1a2b3c",
      "http://localhost:3020/tema-sade/-/-/apple-icon.png",
    ]) {
      expect(await route(url), url).toBeNull();
    }
  });

  it("the platform host keeps its own pages", async () => {
    expect(await route("http://localhost:3020/")).toBeNull();
    expect(await route("https://kartela-platform.vercel.app/kvkk")).toBeNull();
    expect(await route("https://kartela-git-feat-talha-keskin.vercel.app/")).toBeNull();
  });

  it("/m/{slug} opens a venue on any host (path-prefixed preview)", async () => {
    expect(await route("http://localhost:3020/m/rakim")).toBe("/tema-rakim/rakim/tr/ana-sayfa");
    expect(await route("http://localhost:3020/m/rakim/menu")).toBe("/tema-rakim/rakim/tr");
    expect(await route("http://localhost:3020/m/ornek/ar")).toBe("/tema-sade/ornek/ar");
  });

  it("?mekan= goes to the preview switch, keeping the path", async () => {
    const switchTo = async (url: string) => {
      const target = new URL((await route(url)) ?? "/", "http://x");
      return { path: target.pathname, ...Object.fromEntries(target.searchParams) };
    };
    expect(await switchTo("http://localhost:3020/?mekan=rakim")).toEqual({
      path: "/api/onizleme",
      yol: "",
      mekan: "rakim",
    });
    // An empty value counts as "no parameter" in Next.js; leaving the preview is ?mekan=platform.
    expect(await switchTo("http://localhost:3020/kvkk?mekan=platform")).toEqual({
      path: "/api/onizleme",
      yol: "kvkk",
      mekan: "platform",
    });
  });

  it("the preview cookie turns the platform host into the venue, except the panel", async () => {
    const cookies = { kartela_onizleme: "ornek" };
    expect(await route("http://localhost:3020/", { cookies })).toBe("/tema-sade/ornek/tr");
    expect(await route("http://localhost:3020/ar", { cookies })).toBe("/tema-sade/ornek/ar");
    expect(await route("http://localhost:3020/panel", { cookies })).toBeNull();
  });

  it("a venue host still serves the shared API and assets (not caught as unknown)", async () => {
    expect(await route("http://rakim.localhost:3020/api/health")).toBeNull();
    expect(await route("https://rakim-kahve.vercel.app/api/olay")).toBeNull();
  });

  it("BR-KRC-004: an unknown host answers 404", async () => {
    expect(await route("http://bilinmeyen.localhost:3020/")).toBe("/bilinmeyen-alan-adi");
    expect(await route("https://example.com/menu")).toBe("/bilinmeyen-alan-adi");
  });

  it("D-08: the view cookie sends a locale's home to its Keşfet page, and only the home", async () => {
    const kesfet = { cookies: { kartela_gorunum: "kesfet" } };
    expect(await route("http://ornek.localhost:3020/ar", kesfet)).toBe(
      "/tema-sade/ornek/ar/kesfet",
    );
    expect(await route("http://localhost:3020/m/ornek/en", kesfet)).toBe(
      "/tema-sade/ornek/en/kesfet",
    );
    expect(await route("http://ornek.localhost:3020/urun/menemen", kesfet)).toBe(
      "/tema-sade/ornek/tr/urun/menemen",
    );
    expect(
      await route("http://ornek.localhost:3020/", { cookies: { kartela_gorunum: "hizli" } }),
    ).toBe("/tema-sade/ornek/tr");
  });

  it("K-68: a venue with a business home opens it at /, and its menu at /menu", async () => {
    const venue = "https://rakim-kahve.vercel.app";
    expect(await route(`${venue}/en`)).toBe("/tema-rakim/rakim/en/ana-sayfa");
    expect(await route(`${venue}/menu`)).toBe("/tema-rakim/rakim/tr");
    expect(await route(`${venue}/en/menu`)).toBe("/tema-rakim/rakim/en");
    // The view cookie does not hide the home page.
    const kesfet = { cookies: { kartela_gorunum: "kesfet" } };
    expect(await route(`${venue}/`, kesfet)).toBe("/tema-rakim/rakim/tr/ana-sayfa");
    // A venue without one: / stays the menu, and /menu answers too (the shared 404 links it).
    expect(await route("http://ornek.localhost:3020/")).toBe("/tema-sade/ornek/tr");
    expect(await route("http://ornek.localhost:3020/menu")).toBe("/tema-sade/ornek/tr");
  });

  it("K-68: a printed code (/?b=…) still opens the menu, or Keşfet for who chose it", async () => {
    const venue = "https://rakim-kahve.vercel.app";
    expect(await route(`${venue}/?b=M3`)).toBe("/tema-rakim/rakim/tr?b=M3");
    expect(await route(`${venue}/en?b=M3`)).toBe("/tema-rakim/rakim/en?b=M3");
    const kesfet = { cookies: { kartela_gorunum: "kesfet" } };
    expect(await route(`${venue}/?b=M3`, kesfet)).toBe("/tema-rakim/rakim/tr/kesfet?b=M3");
  });
});
