// Lighthouse CI (12-performans §8, PF-05). After `pnpm build`: `pnpm lighthouse`.
// Mobile profile (Lighthouse default). Accessibility and best practices fail below 0.95.
// Venue menu pages (venue hosts, *.localhost), ADR-0006 / plan K-40: performance below 0.90 fails
// and below 0.95 warns; the hard gate is the first paint: FCP ≤ 1.5 s fails above (the first
// product's name and price are in the server HTML, tests/e2e/site.spec.ts). Platform pages warn
// below 0.90. Demo sites are noindex, so the SEO category is replaced by the
// individual SEO audits. Chrome: CI runners have it; locally set CHROME_PATH if not found.

const demo = process.env.PLATFORM_DEMO !== "false";
// LHCI_PORT: a free port when 3020 is taken locally (CI uses 3020).
const port = process.env.LHCI_PORT ?? "3020";
const base = `http://localhost:${port}`;

// Platform home + legal text template + the venue matrix (D-22): every venue's quick menu, Keşfet
// and, where it has one, its home page (K-68) on its own host (ADR-0002 v2; Chrome resolves *.localhost). The fixture venue runs Sade
// (the e2e job seeds it). A venue added with `pnpm mekan:yeni` is added to this list.
const venueSlugs = [
  "rakim",
  "ornek",
  "kepce",
  "merdane",
  "hasat",
  "yosun",
  "perde",
  "livar",
  "makam",
  "kivilcim",
  "imbik",
  "peksimet",
  "sahanda",
  "duble",
  "sezlong",
  "revak",
  "kokten",
];
// Venues without a home page: their menu is "/" itself.
const menuAtRoot = ["ornek"];
const allUrls = [
  `${base}/`,
  `${base}/kvkk`,
  ...venueSlugs.flatMap((slug) => [
    `http://${slug}.localhost:${port}/`,
    ...(menuAtRoot.includes(slug) ? [] : [`http://${slug}.localhost:${port}/menu`]),
    `http://${slug}.localhost:${port}/kesfet`,
  ]),
];
// LHCI_SHARD="2/4": CI measures the pages on several runners at once, each page on one (K-64).
// Never two Lighthouse runs on one machine: they would share the processor and the scores drop.
const [shard, shards] = (process.env.LHCI_SHARD ?? "1/1").split("/").map(Number);
const urls = allUrls.filter((_, index) => index % shards === shard - 1);

// Category scores are judged on the median run of the three ("median-run"); the default would
// take the best run, which hid a 0.93 performance run behind a 0.99 one (D-01 CI).
const median = { aggregationMethod: "median-run" };

const shared = {
  "categories:accessibility": ["error", { minScore: 0.95, ...median }],
  "categories:best-practices": ["error", { minScore: 0.95, ...median }],
  "categories:seo": demo ? "off" : ["error", { minScore: 1 }],
  ...(demo
    ? {
        "document-title": "error",
        "meta-description": "error",
        "http-status-code": "error",
        "crawlable-anchors": "error",
        canonical: "error",
        hreflang: "error",
        "link-text": "warn",
      }
    : {}),
};

// A venue's menu: /menu, or "/" where the venue has no home page.
const MENU = "^https?://(ornek\\.localhost(:\\d+)?/$|[a-z0-9-]+\\.localhost(:\\d+)?/menu$)";
const HOME = "^https?://(?!ornek\\.)[a-z0-9-]+\\.localhost(:\\d+)?/$";

module.exports = {
  ci: {
    collect: {
      startServerCommand: `node node_modules/next/dist/bin/next start -p ${port}`,
      startServerReadyPattern: "Ready in",
      url: urls,
      numberOfRuns: 3, // median of three: the performance score moves between runs
      settings: { chromeFlags: "--no-sandbox --headless=new" },
    },
    assert: {
      assertMatrix: [
        {
          // Venue menu pages (K-17: the hard gate).
          matchingUrlPattern: MENU,
          assertions: {
            ...shared,
            "categories:performance": ["error", { minScore: 0.9, ...median }],
            "first-contentful-paint": ["error", { maxNumericValue: 1500, ...median }],
          },
        },
        {
          // Same venue pages: the 0.95 target stays visible as a warning (ADR-0006).
          matchingUrlPattern: MENU,
          assertions: { "categories:performance": ["warn", { minScore: 0.95, ...median }] },
        },
        {
          // Home pages (K-68): the first paint is gated like the menu's, with the web fonts of a
          // photographic page in mind; the opening photo is the LCP, so the score warns.
          matchingUrlPattern: HOME,
          assertions: {
            ...shared,
            "categories:performance": ["warn", { minScore: 0.9, ...median }],
            "first-contentful-paint": ["error", { maxNumericValue: 1800, ...median }],
            "cumulative-layout-shift": ["error", { maxNumericValue: 0.1, ...median }],
          },
        },
        {
          // Keşfet (D-22): the first paint is gated, the score warns. Its opening photo is the
          // LCP (≈ 3.3 s simulated locally); docs/ilerleme.md → Bilinen sorunlar.
          matchingUrlPattern: "^https?://[a-z0-9-]+\\.localhost(:\\d+)?/kesfet.*$",
          assertions: {
            ...shared,
            "categories:performance": ["warn", { minScore: 0.9, ...median }],
            "first-contentful-paint": ["error", { maxNumericValue: 1500, ...median }],
          },
        },
        {
          matchingUrlPattern: "^https?://(localhost|127\\.0\\.0\\.1)[:/].*",
          assertions: {
            ...shared,
            "categories:performance": ["warn", { minScore: 0.9, ...median }],
          },
        },
      ],
    },
    upload: { target: "filesystem", outputDir: ".lighthouseci" },
  },
};
