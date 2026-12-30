import { expect, test } from "@playwright/test";

import kepceMenu from "../../content/mekanlar/kepce/menu";
import { uiText } from "../../src/platform/i18n/ui";
import { menuUrl, venueHost } from "./routes";

/**
 * Deneme mekânı Kepçe (D-39, REQ-035) on Sade's "tezgah" look (K-62): the look reaches the page,
 * the menu of the day shows full and half portions in two columns, Sunday is closed, Arabic runs
 * right to left. The daily menu is chosen in the browser, so the browser clock picks the day; the
 * seed writes the next 14 business dates, and the days chosen here fall inside that window.
 */

const ui = uiText("tr");
const daily = kepceMenu.menus.find((menu) => menu.kind === "daily");
const itemName = (slug: string) =>
  kepceMenu.items.find((item) => item.slug === slug)?.name.tr ?? slug;

/** Noon in Istanbul on the next given ISO weekday (1 = Monday … 7 = Sunday), at least 2 days out. */
function nextWeekday(isoDay: number): Date {
  const date = new Date(Date.now() + 2 * 86_400_000);
  while (((date.getUTCDay() + 6) % 7) + 1 !== isoDay) date.setUTCDate(date.getUTCDate() + 1);
  date.setUTCHours(9, 0, 0, 0); // 12:00 Europe/Istanbul
  return date;
}

test.describe("Kepçe · tezgâh camı", () => {
  test("K-62: the venue's look and its faces reach the static HTML", async ({ request }) => {
    const html = await (
      await request.get("/menu", { headers: { host: venueHost("kepce") } })
    ).text();
    expect(html).toContain('data-gorunum="tezgah"');
    expect(html).toContain("Her gün tezgâhta");
    expect(html).toContain("Talha Keskin");
  });

  test("BR-MST-005: a weekday's pots show full and half portion in two columns", async ({
    page,
  }) => {
    await page.clock.setFixedTime(nextWeekday(1));
    await page.goto(menuUrl("kepce"));
    const pots = page.getByRole("region", { name: daily?.name.tr ?? "" });
    const first = daily?.daily?.weekdays["1"]?.[0] ?? "";
    const row = pots.getByRole("button", { name: new RegExp(itemName(first)) });
    await expect(row).toBeVisible();
    // Each price is announced with its column's name, not only placed under a caption.
    await expect(row).toContainText(ui.portionColumns.full);
    await expect(row).toContainText(ui.portionColumns.half);
  });

  test("BR-MST-005: Sunday the stoves are cold — the menu of the day is empty", async ({
    page,
  }) => {
    await page.clock.setFixedTime(nextWeekday(7));
    await page.goto(menuUrl("kepce"));
    const pots = page.getByRole("region", { name: daily?.name.tr ?? "" });
    await expect(pots.getByText(ui.closedNow)).toBeVisible();
    await expect(pots.getByRole("button")).toHaveCount(0);
  });

  test("a list without half portions keeps one price at the edge", async ({ page }) => {
    await page.goto(menuUrl("kepce"));
    const drinks = page.getByRole("button", { name: /Ayran/ });
    await expect(drinks).toBeVisible();
    await expect(drinks).not.toContainText(ui.portionColumns.half);
  });

  test("Arabic runs right to left with the Arabic names", async ({ page }) => {
    await page.goto(menuUrl("kepce", "/ar"));
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("heading", { name: daily?.name.ar ?? "" })).toBeVisible();
  });

  test("SCR-001: the category bar marks the section in view and clears it back at the top", async ({
    page,
  }) => {
    await page.goto(menuUrl("kepce"));
    const bar = page.getByRole("navigation", { name: ui.categories });
    const marked = bar.locator('[aria-current="true"]');
    await expect(marked).toHaveCount(0);
    const last = kepceMenu.menus.at(-1)?.sections?.at(-1)?.name.tr ?? "";
    // The foot of the page: the short last section is marked though it never reaches the line.
    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });
    await expect(marked).toHaveText(last);
    await page.evaluate(() => {
      window.scrollTo(0, 0);
    });
    await expect(marked).toHaveCount(0);
  });
});
