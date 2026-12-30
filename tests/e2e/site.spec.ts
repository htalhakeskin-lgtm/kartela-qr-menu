import { expect, test } from "@playwright/test";

import rakimMenu from "../../content/mekanlar/rakim/menu";
import { venueHost } from "./routes";

/**
 * Smoke test that also proves the right server answers (Levha Faz 3 lesson: another project's
 * Next.js server on the same port made 99 tests run against the wrong site).
 */
test("the platform home is Kartela's", async ({ page }) => {
  const response = await page.goto("/");
  expect(response?.status()).toBe(200);
  await expect(page).toHaveTitle(/Kartela/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("tek altyapıdan");
});

test("legal pages render their text and the template note", async ({ page }) => {
  for (const [path, heading] of [
    ["/kvkk", "Aydınlatma Metni"],
    ["/gizlilik", "Gizlilik Politikası"],
    ["/cerez-politikasi", "Çerez Politikası"],
  ] as const) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
    await expect(page.getByText("Örnek metindir")).toBeVisible();
  }
});

test("an unknown path answers 404 with the platform's page", async ({ page }) => {
  const response = await page.goto("/bu-sayfa-yok");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Bu sayfa bulunamadı");
});

test("the footer's last row carries the maker's credit", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("footer").getByText("Talha Keskin")).toBeVisible();
});

test("Rakım's quick menu: the featured product and its price are in the server HTML", async ({
  request,
}) => {
  // Read from the content file: the menu changes, the rule (first paint from the HTML) does not.
  const featured = rakimMenu.items.find((item) => item.slug === "gunun-filtresi")!;
  const html = await (await request.get("/menu", { headers: { host: venueHost("rakim") } })).text();
  expect(html).toContain(featured.name.tr);
  expect(html).toContain(`${featured.prices[0]!.amount} ₺`);
  expect(html).toContain('lang="tr"');
});
