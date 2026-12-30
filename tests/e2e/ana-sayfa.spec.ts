import { expect, type Page, test } from "@playwright/test";

import { venues } from "../../src/platform/tenant/registry";
import { venueUrl } from "./routes";

/**
 * The business homes (K-68, SCR-020): "/" is the venue's site, /menu its menu, and a code printed
 * before the change still lands on the menu. Overflow, targets, axe and images are checked with
 * every other route (routes.ts); here, what a guest does on the page.
 */
const homes = venues.filter((venue) => venue.home);

for (const venue of homes) {
  test(`${venue.slug}: the home leads to the menu and a scanned code skips it`, async ({
    page,
  }) => {
    await page.goto(venueUrl(venue.slug));
    const main = page.getByRole("main");
    await expect(main.getByRole("heading", { level: 1 })).toHaveCount(1);
    expect(await main.getByRole("heading", { level: 2 }).count()).toBeGreaterThanOrEqual(3);
    await expect(page.locator('a[href$="/menu"]').first()).toHaveAttribute("href", "/menu");

    // Every in-page link of the navigation has its target.
    const missing = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
        .map((link) => link.getAttribute("href")!.slice(1))
        .filter((id) => id !== "" && !document.getElementById(id)),
    );
    expect(missing).toEqual([]);

    // Every product link opens a product that is on the menu.
    const product = main.locator('a[href*="/menu#urun-"]').first();
    await product.click();
    await expect(page).toHaveURL(/\/menu#urun-/);
    await expect(page.getByRole("dialog").first()).toBeVisible();

    await page.goto(venueUrl(venue.slug, "/?b=M1"));
    await expect(page.locator(".kt-ana")).toHaveCount(0);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(/Menü/);
  });
}

/** Scrolls the page to its end like a reader, so every reveal had its turn. */
async function readThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
      // Instant: the page scrolls smoothly (Chromium on Linux animates it), and each step would
      // cut the previous one short.
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((resolve) => setTimeout(resolve, 60));
    }
  });
}

test("with motion on, nothing stays hidden once it was scrolled to", async ({ browser }) => {
  test.setTimeout(120_000);
  const context = await browser.newContext({ reducedMotion: "no-preference" });
  for (const venue of homes) {
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(venueUrl(venue.slug));
    await readThrough(page);
    await expect
      .soft(async () => {
        const hidden = await page
          .locator("[data-gir]")
          .evaluateAll((all) => all.filter((el) => getComputedStyle(el).opacity !== "1").length);
        expect(hidden, `${venue.slug}: hidden blocks`).toBe(0);
      })
      .toPass({ timeout: 6000 });
    expect.soft(errors, venue.slug).toEqual([]);
    await page.close();
  }
  await context.close();
});

test("without JavaScript the home still shows everything", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(venueUrl("merdane"));
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  const last = page.locator("[data-gir]").last();
  await last.scrollIntoViewIfNeeded();
  await expect(last).toBeVisible();
  await expect(last).toHaveCSS("opacity", "1");
  await context.close();
});

test("the request form writes a WhatsApp message and sends nothing itself", async ({ page }) => {
  await page.goto(venueUrl("kepce"));
  await page.evaluate(() => {
    window.open = (url) => {
      document.title = String(url);
      return null;
    };
  });
  const form = page.locator("form.kt-istek");
  await form.getByLabel("Ana yemek").selectOption("İzmir köfte");
  await form.getByLabel("Kaç kişi").fill("20");
  await expect(form.locator("output")).toContainText(/6\.600\s₺/); // 20 × 330 ₺
  await form.getByLabel("Gün").fill("2027-01-04");
  await form.getByRole("button", { name: "Yemeği iste" }).click();
  await expect(page).toHaveTitle(/^https:\/\/wa\.me\/905423115888\?text=/);
  const message = decodeURIComponent((await page.title()).split("text=")[1] ?? "");
  expect(message).toContain("Ana yemek: İzmir köfte");
  expect(message).toContain("Kaç kişi: 20");
  expect(message).toContain("Gün: 2027-01-04");
});

test("the phone menu opens without a script and reaches a section", async ({ page }) => {
  test.skip(test.info().project.name !== "mobile", "the phone's menu");
  await page.goto(venueUrl("duble"));
  await page.getByRole("banner").getByRole("button").first().click();
  await page.locator("[popover]").getByRole("link", { name: "Katlar" }).click();
  await expect(page).toHaveURL(/#katlar$/);
});
