import { expect, test } from "@playwright/test";

import { venues } from "../../src/platform/tenant/registry";
import { venueHost, venueUrl } from "./routes";

/**
 * The sample venues of the other kinds (D-41…D-54, K-64): each opens with its own look, and the
 * rule that is peculiar to its kind reaches the page. Overflow, accessibility, images and SEO run
 * in the shared venue matrix (routes.ts).
 */
const ALCOHOL_NOTE = "Alkollü içkiler 18 yaşını doldurmamış kişilere satılmaz ve sunulmaz.";
/** 10:30 / 23:30 in Istanbul, tomorrow. */
const tomorrow = (utc: string) =>
  new Date(`${new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)}T${utc}Z`);

test("K-64: every Sade venue's look reaches its static HTML, and no two share one", async ({
  request,
}) => {
  const sade = venues.filter((venue) => venue.theme === "sade");
  const pages = await Promise.all(
    sade.map(async ({ slug, look }) => {
      const response = await request.get("/", { headers: { host: venueHost(slug) } });
      return { slug, look: look ?? "", status: response.status(), html: await response.text() };
    }),
  );
  for (const { slug, look, status, html } of pages) {
    expect(status, slug).toBe(200);
    if (look) expect(html, slug).toContain(`data-gorunum="${look}"`);
  }
  const looks = pages.map(({ look }) => look).filter(Boolean);
  expect(new Set(looks).size).toBe(looks.length);
});

test("BR-YSL-004: alcohol is listed with strength, volume and brand, without a photo", async ({
  page,
}) => {
  await page.goto(venueUrl("makam"));
  const row = page.getByRole("button", { name: /Rakı 35 cl/ });
  await expect(row).toContainText("350 ml");
  await expect(row).toContainText("%");
  await expect(row.locator("img")).toHaveCount(0);
  await expect(page.getByText(ALCOHOL_NOTE)).toBeVisible();

  await page.goto(venueUrl("sezlong"));
  await expect(page.getByText(ALCOHOL_NOTE)).toHaveCount(0);
});

test("Revak: room service follows the clock, breakfast in the morning and the night menu late", async ({
  page,
}) => {
  await page.clock.setFixedTime(tomorrow("07:30:00"));
  await page.goto(venueUrl("revak"));
  await expect(page.getByRole("button", { name: /Tepside kahvaltı/ })).toBeEnabled();
  const menus = page.getByRole("heading", { level: 2 });
  await expect(menus.first()).toHaveText("Kahvaltı");

  await page.clock.setFixedTime(tomorrow("20:30:00"));
  await page.reload();
  await expect(menus.first()).not.toHaveText("Kahvaltı");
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
