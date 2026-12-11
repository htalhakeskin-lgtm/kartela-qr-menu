import { expect, type Locator, type Page, test } from "@playwright/test";

import { uiText } from "../../src/platform/i18n/ui";
import { ownClientAddress, signInAsDemo } from "./panel-users";
import { venueUrl } from "./routes";

/**
 * Keyboard tour (08-erisilebilirlik, kalite kapısı C-4): every venue's menu and the panel are used
 * with the keyboard alone. The first Tab reaches the skip link (WCAG 2.4.1); a product opens with
 * Enter, Escape closes it and the focus goes back to the product; the focused control is visibly
 * marked. Desktop only: the phone has no Tab key.
 */

const ui = uiText("tr");

/** Tabs until `target` has the focus; fails after `max` presses. */
async function tabTo(page: Page, target: Locator, max = 80): Promise<void> {
  for (let i = 0; i < max; i += 1) {
    await page.keyboard.press("Tab");
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error("Klavyeyle hedefe ulaşılamadı");
}

/** The focused element draws an outline or a ring (box-shadow): focus is visible. */
async function focusIsVisible(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const el = document.activeElement;
    if (!el) return false;
    const style = getComputedStyle(el);
    return (
      (style.outlineStyle !== "none" && style.outlineWidth !== "0px") || style.boxShadow !== "none"
    );
  });
}

test.beforeEach(() => {
  test.skip(test.info().project.name !== "desktop", "keyboard tour on the desktop project");
});

for (const venue of ["rakim", "kepce"] as const) {
  test(`${venue}: skip link, a product opens and closes from the keyboard`, async ({ page }) => {
    await page.goto(venueUrl(venue));
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: ui.skipToContent });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#icerik$/);

    // From the content, the first product button opens with Enter.
    const first = page.getByRole("main").getByRole("listitem").getByRole("button").first();
    await tabTo(page, first);
    expect(await focusIsVisible(page)).toBe(true);
    const product = await page.evaluate(() => document.activeElement?.textContent ?? "");
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    expect(await page.evaluate(() => document.activeElement?.textContent ?? "")).toBe(product);
  });
}

test("panel: the menu and the sold-out switch are reached by keyboard", async ({ page }) => {
  await ownClientAddress(page);
  await signInAsDemo(page, "Kepçe · sahip");
  await page.goto("/panel/kepce"); // a fresh page: the first Tab starts from the top
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "İçeriğe geç" })).toBeFocused();
  await tabTo(page, page.getByRole("link", { name: "Müsaitlik", exact: true }).first());
  expect(await focusIsVisible(page)).toBe(true);
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/panel\/kepce\/musaitlik$/);
  await tabTo(page, page.getByRole("button", { name: /^Tükendi/ }).first());
  expect(await focusIsVisible(page)).toBe(true);
});
