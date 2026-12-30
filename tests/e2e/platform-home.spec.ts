import { expect, test } from "@playwright/test";

import { venues } from "../../src/platform/tenant/registry";

/**
 * The platform introduction (D-38; REQ-034, SCR-050): the case study page on the platform host.
 * Overflow, accessibility, image sharpness and SEO run in the shared matrices.
 */
test("REQ-034: the phone shows the dominant image in the first screen (GK-01)", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const hero = page.getByRole("img", { name: /Rakım'ın telefonda açılan menüsü/ });
  await expect(hero).toBeVisible();
  const box = await hero.boundingBox();
  expect(box).not.toBeNull();
  // At least half of the screen's height is the image, and it starts in the first screen.
  expect(box!.y).toBeLessThan(844 * 0.5);
  expect(Math.min(box!.y + box!.height, 844) - box!.y).toBeGreaterThan(844 * 0.5);
});

test("REQ-034: showcase, case study and the request's path are on the page", async ({ page }) => {
  await page.goto("/");
  for (const name of [
    "Aynı motor, ayrı mekânlar",
    "On dört mekân türü daha",
    "Vaka çalışması",
    "Bir isteğin yolu",
  ]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  // Every venue of the registry is shown, except the test fixture ("ornek").
  const samples = venues.filter(({ slug }) => !["rakim", "kepce", "ornek"].includes(slug));
  expect(samples).toHaveLength(14);
  await expect(page.getByRole("heading", { level: 3 })).toHaveText([
    "Rakım · akşam",
    "Rakım · Keşfet",
    "Kepçe · hazır tema Sade",
    ...samples.map(({ name }) => name),
  ]);
  await expect(page.getByRole("link", { name: "Rakım'ın menüsünü açın" })).toHaveAttribute(
    "href",
    /rakim/,
  );
  await expect(page.getByRole("link", { name: "Panel demosuna girin" })).toHaveAttribute(
    "href",
    "/panel/giris",
  );
});
