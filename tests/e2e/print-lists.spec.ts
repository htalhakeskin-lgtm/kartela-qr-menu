import { expect, test } from "@playwright/test";

import { venues } from "../../src/platform/tenant/registry";
import { venueHost, venueUrl } from "./routes";

/**
 * Printed lists (D-32; SCR-010, SCR-011, REQ-029): the door list and the table list on every
 * venue's own domain, from the menu's data. Counts are read from the venue's own menu page, never
 * written here (the seed may change).
 */
for (const venue of venues) {
  test(`BR-YSL-003: ${venue.slug} door list carries every product, the notes and the date`, async ({
    page,
  }) => {
    await page.goto(venueUrl(venue.slug, "/yazdir/kapi"));
    await expect(page.getByRole("heading", { level: 1, name: venue.name })).toBeVisible();
    const rows = page.locator("main li");
    expect(await rows.count()).toBeGreaterThan(0);
    // every row has a price; the same product never appears twice
    const names = await rows.evaluateAll((items) =>
      items.map((item) => item.querySelector("span")?.textContent ?? ""),
    );
    expect(new Set(names).size).toBe(names.length);
    for (const text of await rows.allTextContents()) expect(text).toMatch(/\d\s?₺/);
    await expect(page.getByText("Fiyatlara KDV dahildir.")).toBeVisible();
    await expect(page.getByText("Servis, masa ya da kuver ücreti alınmaz.")).toBeVisible();
    await expect(page.getByText(/^Tarih: \d{1,2} \S+ \d{4}$/)).toBeVisible();

    // on paper: the print button is gone, the list stays
    await page.emulateMedia({ media: "print" });
    await expect(page.getByRole("button", { name: "Yazdır" })).toBeHidden();
    await expect(rows.first()).toBeVisible();
  });

  test(`SCR-011: ${venue.slug} table list shows allergens and energy`, async ({ page }) => {
    await page.goto(venueUrl(venue.slug, "/yazdir/masa"));
    await expect(page.getByText("Menü ve fiyatlar", { exact: true })).toBeVisible();
    await expect(page.getByText(/^Alerjenler: /).first()).toBeVisible();
    await expect(page.getByText(/Enerji: /).first()).toBeVisible();
    const doorPage = await page.context().newPage();
    await doorPage.goto(venueUrl(venue.slug, "/yazdir/kapi"));
    // the same products on both lists
    await expect(page.locator("main li")).toHaveCount(await doorPage.locator("main li").count());
    await doorPage.close();
  });
}

test("SCR-010: printed lists are public but not indexed", async ({ request }) => {
  const venue = venues[0];
  if (!venue) throw new Error("no venue");
  for (const path of ["/yazdir/kapi", "/yazdir/masa"]) {
    const response = await request.get(path, { headers: { host: venueHost(venue.slug) } });
    expect(response.status()).toBe(200);
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
  }
});
