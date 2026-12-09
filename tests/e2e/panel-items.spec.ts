import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import {
  createPanelUser,
  ownClientAddress,
  removeItemsNamed,
  removePanelUser,
  signIn,
} from "./panel-users";
import { venueUrl } from "./routes";

/** Panel products (D-24; SCR-105, SCR-106, REQ-016). Fixture venue only; removes what it adds. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-106: a manager adds a product and the visitor menu shows it with its price", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "urun",
    membership: { venue: "ornek", role: "manager" },
  });
  const name = `E2E ürün ${randomUUID().slice(0, 6)}`;
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/urunler/yeni");
    await page.getByLabel("Durum").selectOption("published");
    await page.getByLabel("Ad (Türkçe)").fill(name);
    await page.getByLabel("Tutar (₺)").first().fill("145,50");
    await page.getByLabel("Bileşenler (Türkçe)").fill("Su, tuz");
    await page.getByLabel("Enerji (kcal)").fill("90");
    await page
      .getByLabel(/Çorbalar$/)
      .first()
      .check();
    await page.getByRole("button", { name: "Ürünü ekle" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    await page.goto(`/panel/ornek/urunler?q=${encodeURIComponent(name)}`);
    await expect(page.getByRole("link", { name: new RegExp(name) })).toContainText("145,50 ₺");

    const visitor = await page.context().newPage();
    await visitor.goto(venueUrl("ornek"));
    await expect(visitor.getByText(name).first()).toBeVisible();
    await visitor.close();
  } finally {
    await removePanelUser(manager);
    await removeItemsNamed("E2E ürün");
  }
});
