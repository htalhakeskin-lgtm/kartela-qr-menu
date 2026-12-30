import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { findOverflow } from "./checks";
import { ownClientAddress } from "./panel-users";
import { menuUrl, venueHost, venueUrl } from "./routes";

/**
 * Special cases (D-37; REQ-033, SCR-006, BR-GZL-001, BR-BGL-001) on Rakım's demo data: the
 * "Barista defteri" password menu and the demo tables Masa 1–8. Writes nothing but the rate limit
 * counter, under an address of its own.
 */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("BR-GZL-001: the static menu names the password menu and carries none of its content", async ({
  request,
}) => {
  const html = await (await request.get("/menu", { headers: { host: venueHost("rakim") } })).text();
  expect(html).toContain("Barista defteri");
  expect(html).not.toContain("Cascara");
  expect(html).not.toContain("Bu hafta denediklerimiz");
});

test("BR-GZL-001: the gate refuses a wrong password and opens the menu with the right one", async ({
  page,
  browser,
}) => {
  await page.goto(menuUrl("rakim"));
  const locked = page.getByRole("region", { name: "Barista defteri" });
  await locked.getByRole("link", { name: "Şifreyi girin" }).click();
  await expect(page).toHaveURL(/\/gizli\/barista-defteri$/);
  await expect(page.getByRole("heading", { level: 1, name: "Barista defteri" })).toBeVisible();
  await expect(page.getByText("Cascara tonik")).toHaveCount(0);

  expect.soft(await findOverflow(page)).toBeNull();
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  expect(axe.violations.map((violation) => violation.id)).toEqual([]);

  await page.getByLabel("Şifre").fill("yanlis");
  await page.getByRole("button", { name: "Aç", exact: true }).click();
  await expect(page.locator("form").getByRole("alert")).toContainText("Şifre doğru değil");

  await page.getByLabel("Şifre").fill("defter");
  await page.getByRole("button", { name: "Aç", exact: true }).click();
  await expect(page.getByRole("button", { name: /Cascara tonik/ })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: /Cascara tonik/ })).toBeVisible();
  await expect(page.getByRole("link", { name: "Menüye dön" })).toBeVisible();

  // Another browser (another guest) still meets the gate.
  const stranger = await browser.newPage();
  await stranger.goto(venueUrl("rakim", "/gizli/barista-defteri"));
  await expect(stranger.getByLabel("Şifre")).toBeVisible();
  await expect(stranger.getByText("Cascara tonik")).toHaveCount(0);
  await stranger.close();
});

test("REQ-033: a table's QR names the table in the top bar; an unknown code is ignored", async ({
  page,
}) => {
  await page.goto(venueUrl("rakim", "/?b=M3"));
  await expect(page.getByRole("banner").getByText("Masa 3")).toBeVisible();
  await page.goto(venueUrl("rakim", "/?b=ZZ9"));
  await expect(page.getByRole("heading", { level: 2 }).first()).toBeVisible();
  await expect(page.getByRole("banner").getByText(/Masa/)).toHaveCount(0);
});
