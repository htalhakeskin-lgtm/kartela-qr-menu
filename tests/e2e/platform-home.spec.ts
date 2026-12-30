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
  const hero = page.getByRole("img", { name: /^Rakım.* sitesinin telefondaki ilk ekranı/ });
  await expect(hero).toBeVisible();
  const box = await hero.boundingBox();
  expect(box).not.toBeNull();
  // At least half of the screen's height is the image, and it starts in the first screen.
  expect(box!.y).toBeLessThan(844 * 0.5);
  expect(Math.min(box!.y + box!.height, 844) - box!.y).toBeGreaterThan(844 * 0.5);
});

test("REQ-034: the venues, case study and the request's path are on the page", async ({ page }) => {
  await page.goto("/");
  for (const name of ["Tasarım ilk ekranda bitmez", "Vaka çalışması", "Bir isteğin yolu"]) {
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
  }
  // Every venue of the registry is shown, except the test fixture ("ornek").
  const shown = venues.filter(({ slug }) => slug !== "ornek").map(({ name }) => name);
  expect(shown).toHaveLength(16);
  const cards = page.getByRole("list", { name: "Mekânlar" }).getByRole("heading", { level: 2 });
  expect((await cards.allTextContents()).sort()).toEqual(shown.sort());
  await expect(page.getByRole("link", { name: "Rakım'ın sitesini açın" })).toHaveAttribute(
    "href",
    /rakim/,
  );
  await expect(page.getByRole("link", { name: "Panel demosuna girin" })).toHaveAttribute(
    "href",
    "/panel/giris",
  );
});
