import { createRequire } from "node:module";

import { describe, expect, it } from "vitest";

import { venues } from "../src/platform/tenant/registry";

/**
 * D-22: lighthouserc.js (CommonJS, cannot import the TypeScript registry) lists every venue's
 * home page (K-68), quick menu and Keşfet. This keeps the list in step with the registry.
 */
const config = createRequire(import.meta.url)("../lighthouserc.js") as {
  ci: { collect: { url: string[] } };
};

describe("Lighthouse venue matrix", () => {
  it("measures every registered venue's pages", () => {
    for (const venue of venues) {
      const paths = config.ci.collect.url
        .map((url) => new URL(url))
        .filter((url) => url.hostname === `${venue.slug}.localhost`)
        .map((url) => url.pathname);
      expect(paths, venue.slug).toEqual(venue.home ? ["/", "/menu", "/kesfet"] : ["/", "/kesfet"]);
    }
  });
});
