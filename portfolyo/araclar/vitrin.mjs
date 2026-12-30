#!/usr/bin/env node
/**
 * Platform showcase images (D-38, REQ-034): the venues' own pages photographed on a phone and
 * stored as WebP variants under public/vitrin/{name}/{width}.webp, the same ladder as panel
 * uploads (640, 960; src/lib/image-loader.ts picks the narrowest that fits).
 *
 *   pnpm db:reset && pnpm build && pnpm start   # the local server on :3020
 *   node portfolyo/araclar/vitrin.mjs
 *
 * The clock is fixed per shot (Istanbul time), so the day set, the evening set and the menu being
 * served are the same on every run. Reduced motion: every animation in its final frame.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { chromium } from "@playwright/test";
import sharp from "sharp";

const PORT = process.env.PORT ?? "3020";
const WIDTHS = [640, 960];
const SHOTS = [
  // 10:30 in Istanbul: the morning menu is open, Rakım's day set.
  { name: "rakim-gunduz", url: `http://rakim.localhost:${PORT}/`, at: "2026-12-08T07:30:00Z" },
  // 21:30: Rakım's evening set ("Gece defteri"), scrolled to the espresso bar so it does not
  // repeat the day shot's opening frame.
  {
    name: "rakim-aksam",
    url: `http://rakim.localhost:${PORT}/`,
    at: "2026-12-08T18:30:00Z",
    scrollTo: "Espresso",
  },
  {
    name: "rakim-kesfet",
    url: `http://rakim.localhost:${PORT}/kesfet`,
    at: "2026-12-08T11:00:00Z",
  },
  // Kepçe on Sade's "tezgah" look (D-39): a Tuesday 12:30, scrolled to today's pots. The menu of
  // the day holds the 14 business days after the seed: the day must fall inside that window.
  {
    name: "kepce-tezgah",
    url: `http://kepce.localhost:${PORT}/`,
    at: "2026-12-15T09:30:00Z",
    scrollTo: "Günün tenceresi",
    scrollLevel: 2,
    offset: 96,
  },
];

/** The sample venues (D-41…D-54): the first screen of the menu, one per kind of place. */
const SAMPLES =
  "merdane hasat yosun perde livar makam kivilcim imbik peksimet sahanda duble sezlong revak kokten";
for (const slug of SAMPLES.split(" ")) {
  SHOTS.push({
    name: slug,
    url: `http://${slug}.localhost:${PORT}/`,
    at: "2026-12-15T09:30:00Z",
  });
}

/** `node vitrin.mjs merdane revak` retakes only the named shots; no name = all. */
const only = process.argv.slice(2);
const queue = SHOTS.filter((shot) => only.length === 0 || only.includes(shot.name));

const browser = await chromium.launch();
try {
  async function worker() {
    for (let shot = queue.shift(); shot; shot = queue.shift()) await take(shot);
  }
  await Promise.all([worker(), worker(), worker(), worker()]);

  async function take(shot) {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 3,
      isMobile: true,
      hasTouch: true,
      colorScheme: "light",
      reducedMotion: "reduce",
      locale: "tr-TR",
      timezoneId: "Europe/Istanbul",
    });
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date(shot.at));
    await page.goto(shot.url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    if (shot.scrollTo) {
      await page
        .getByRole("heading", { level: shot.scrollLevel ?? 3, name: shot.scrollTo, exact: true })
        .first()
        .evaluate((heading, offset) => {
          window.scrollTo(0, heading.getBoundingClientRect().top + window.scrollY - offset);
        }, shot.offset ?? 150);
      await page.waitForTimeout(600);
    }
    const png = await page.screenshot({ type: "png" });
    const dir = path.resolve("public/vitrin", shot.name);
    await mkdir(dir, { recursive: true });
    for (const width of WIDTHS) {
      const file = path.join(dir, `${String(width)}.webp`);
      await writeFile(file, await sharp(png).resize({ width }).webp({ quality: 82 }).toBuffer());
    }
    console.log(`✓ ${shot.name}`);
    await context.close();
  }
} finally {
  await browser.close();
}
