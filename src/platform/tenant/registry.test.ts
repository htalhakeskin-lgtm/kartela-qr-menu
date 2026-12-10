import { describe, expect, it } from "vitest";

import {
  EMPTY_THEME_SLUG,
  isVenueRoute,
  localeParamsOf,
  themeLocaleParams,
  venueOrigin,
  venueParamsOf,
  venues,
} from "./registry";
import { applyOverlay, parseRegistry, THEMES, type VenueRecordInput } from "./registry-schema";

const base: VenueRecordInput = {
  slug: "deneme",
  name: "Deneme",
  kind: "lokanta",
  theme: "sade",
  locales: ["tr"],
  defaultLocale: "tr",
  domains: ["deneme.vercel.app"],
  mode: "demo",
};

describe("venue registry (ADR-0002 v2)", () => {
  it("the shipped registry is valid and includes Rakım on its own domain", () => {
    const rakim = venues.find((venue) => venue.slug === "rakim");
    expect(rakim?.theme).toBe("rakim");
    expect(rakim && venueOrigin(rakim)).toBe("https://rakim-kahve.vercel.app");
  });

  it("static params follow the registry: one entry per venue × locale of the theme", () => {
    expect(themeLocaleParams("rakim")).toEqual([
      { mekan: "rakim", dil: "tr" },
      { mekan: "rakim", dil: "en" },
    ]);
    for (const slug of ["ornek", "kepce"]) {
      expect(
        themeLocaleParams("sade")
          .filter((p) => p.mekan === slug)
          .map((p) => p.dil),
      ).toEqual(["tr", "en", "ar"]);
    }
  });

  it("every theme tree keeps at least one static param when fixtures are left out (production)", () => {
    // Regression: when a theme had only the fixture venue (Sade before Kepçe, D-39), the
    // production build's generateStaticParams returned [] and Cache Components stopped the deploy.
    const production = venues.filter((venue) => !venue.fixture);
    for (const theme of THEMES) {
      expect(localeParamsOf(production, theme).length, theme).toBeGreaterThan(0);
      expect(venueParamsOf(production, theme).length, theme).toBeGreaterThan(0);
    }
    // A theme with no production venue keeps one placeholder param, which 404s.
    expect(localeParamsOf([], "sade")).toEqual([{ mekan: EMPTY_THEME_SLUG, dil: "tr" }]);
    expect(isVenueRoute("sade", EMPTY_THEME_SLUG, "tr")).toBe(false); // the placeholder 404s
  });

  it("rejects a default locale the venue does not serve", () => {
    expect(() => parseRegistry([{ ...base, defaultLocale: "en" }])).toThrow(/defaultLocale/);
  });

  it("rejects a slug that cannot be a subdomain or path segment", () => {
    expect(() => parseRegistry([{ ...base, slug: "Rakım Kahve" }])).toThrow(/slug/);
  });

  it("rejects slugs the routing reserves (preview exit, panel, api)", () => {
    for (const slug of ["platform", "panel", "api"]) {
      expect(() => parseRegistry([{ ...base, slug }]), slug).toThrow(/ayrılmış/);
    }
  });

  it("BR-KRC-004: rejects one host bound to two venues", () => {
    expect(() =>
      parseRegistry([base, { ...base, slug: "ikinci", domains: ["deneme.vercel.app"] }]),
    ).toThrow(/deneme\.vercel\.app hem deneme hem ikinci/);
  });

  it("rejects duplicate slugs and malformed domains", () => {
    expect(() => parseRegistry([base, { ...base, domains: [] }])).toThrow(/slug tekrarlandı/);
    expect(() => parseRegistry([{ ...base, domains: ["https://deneme.app"] }])).toThrow();
  });
});

describe("K-50: panel changes laid over the venue files at build time", () => {
  const record: VenueRecordInput = { ...base, domains: ["deneme.example.com"], mode: "demo" };

  it("changes the mode and adds bound domains after the canonical one", () => {
    const [merged] = applyOverlay([record], {
      deneme: { mode: "live", domains: ["deneme.example.com", "menu.deneme.com.tr"] },
    });
    expect(merged?.mode).toBe("live");
    expect(merged?.domains).toEqual(["deneme.example.com", "menu.deneme.com.tr"]);
  });

  it("leaves other venues alone and ignores unknown slugs", () => {
    const merged = applyOverlay([record], { baska: { mode: "live" } });
    expect(merged).toEqual([record]);
  });

  it("a host bound to two venues still fails validation (BR-KRC-004)", () => {
    const other: VenueRecordInput = { ...record, slug: "ikinci", domains: ["ikinci.example.com"] };
    expect(() =>
      parseRegistry(applyOverlay([record, other], { ikinci: { domains: ["deneme.example.com"] } })),
    ).toThrow();
  });
});
