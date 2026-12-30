import { expect, test } from "@playwright/test";

import { venues } from "../../src/platform/tenant/registry";
import { menuUrl, venueHost, venueUrl } from "./routes";

/**
 * The sample venues of the other kinds (D-41…D-54, K-65): each has its own theme (K-66), and the
 * rule that is peculiar to its kind reaches the page. Overflow, accessibility, images and SEO run
 * in the shared venue matrix (routes.ts).
 */
const ALCOHOL_NOTE = "Alkollü içkiler 18 yaşını doldurmamış kişilere satılmaz ve sunulmaz.";
/** 10:30 / 23:30 in Istanbul, tomorrow. */
const tomorrow = (utc: string) =>
  new Date(`${new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)}T${utc}Z`);

test("K-66: every sample venue has a theme of its own; only the trial venue uses Sade", async ({
  request,
}) => {
  test.skip(test.info().project.name !== "desktop", "runs once");
  const real = venues.filter(({ slug }) => slug !== "ornek"); // the fixture venue
  expect(real.filter(({ theme }) => theme === "sade").map(({ slug }) => slug)).toEqual(["kepce"]);
  const pages = await Promise.all(
    real.map(async ({ slug, theme }) => {
      const response = await request.get("/menu", { headers: { host: venueHost(slug) } });
      const html = await response.text();
      const paper = /<meta name="theme-color" content="([^"]+)"/.exec(html)?.[1];
      return { slug, theme, status: response.status(), paper };
    }),
  );
  for (const { slug, status } of pages) expect(status, slug).toBe(200);
  expect(new Set(pages.map(({ theme }) => theme)).size).toBe(pages.length);
  expect(new Set(pages.map(({ paper }) => paper)).size, "no two share a paper colour").toBe(
    pages.length,
  );
});

test("BR-YSL-004: alcohol is listed with strength, volume and brand, without a photo", async ({
  page,
}) => {
  await page.goto(menuUrl("makam"));
  const row = page.getByRole("button", { name: /Rakı 35 cl/ });
  await expect(row).toContainText("350 ml");
  await expect(row).toContainText("%");
  await expect(row.locator("img")).toHaveCount(0);
  await expect(page.getByText(ALCOHOL_NOTE)).toBeVisible();

  await page.goto(menuUrl("sezlong"));
  await expect(page.getByText(ALCOHOL_NOTE)).toHaveCount(0);
});

test("Revak: room service follows the clock, breakfast in the morning and the night menu late", async ({
  page,
}) => {
  await page.clock.setFixedTime(tomorrow("07:30:00"));
  await page.goto(menuUrl("revak"));
  await expect(page.getByRole("button", { name: /Tepside kahvaltı/ })).toBeEnabled();
  // The serving order is the server's (D-17); the opening follows the browser's clock.
  const open = page.locator('li[aria-current="time"]');
  await expect(page.getByRole("heading", { name: "Günaydın" })).toBeVisible();
  await expect(open).toHaveText(/^Kahvaltı/);

  await page.clock.setFixedTime(tomorrow("20:30:00"));
  await page.reload();
  await expect(page.getByRole("heading", { name: "İyi geceler" })).toBeVisible();
  await expect(open).toHaveText(/^Gece/);
});

test("Şezlong and Revak: the code knows the sunbed and the room", async ({ page }) => {
  await page.goto(venueUrl("sezlong", "/?b=S1"));
  await expect(
    page.getByRole("banner").getByText("Şezlong 1").filter({ visible: true }),
  ).toBeVisible();
  await page.goto(venueUrl("revak", "/?b=O101"));
  await expect(
    page.getByRole("banner").getByText("Oda 101").filter({ visible: true }),
  ).toBeVisible();
});
