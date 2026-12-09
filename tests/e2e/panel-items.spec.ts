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

    // D-25: "Yanına" pairing, saved separately from the product form
    const pairings = page.getByRole("group", { name: "Yanına" });
    await pairings.getByRole("searchbox", { name: "Ürün ara" }).fill("mercimek");
    await pairings.getByLabel("Mercimek çorbası").check();
    await page.getByRole("button", { name: "Görsel ve ilişkileri kaydet" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Görsel ve ilişkiler kaydedildi." }),
    ).toBeVisible();
    await page.reload();
    await expect(
      page.getByRole("group", { name: "Yanına" }).getByLabel("Mercimek çorbası"),
    ).toBeChecked();

    await page.goto(`/panel/ornek/urunler?q=${encodeURIComponent(name)}`);
    await expect(page.getByRole("link", { name: new RegExp(name) })).toContainText("145,50 ₺");

    const visitor = await page.context().newPage();
    await visitor.goto(venueUrl("ornek"));
    await visitor
      .getByRole("main")
      .getByRole("button", { name: new RegExp(name) })
      .first()
      .click();
    const sheet = visitor.getByRole("dialog");
    await expect(sheet.getByRole("heading", { name: "Yanına" })).toBeVisible();
    await expect(sheet.getByText("Mercimek çorbası")).toBeVisible();
    await visitor.close();
  } finally {
    await removePanelUser(manager);
    await removeItemsNamed("E2E ürün");
  }
});
