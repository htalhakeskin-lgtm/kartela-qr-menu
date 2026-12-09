import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import {
  createPanelUser,
  ownClientAddress,
  removeOptionGroupsNamed,
  removePanelUser,
  signIn,
} from "./panel-users";

/** Panel option groups and rules (D-26; SCR-107, BR-SCN-001…003). Fixture venue only. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-107: a manager adds a group, a rule, and tries it in the simulation", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "secenek",
    membership: { venue: "ornek", role: "manager" },
  });
  const name = `E2E grup ${randomUUID().slice(0, 6)}`;
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.getByRole("link", { name: "Seçenekler" }).first().click();
    await page.getByRole("link", { name: "Yeni grup" }).click();

    await page.getByLabel("Grup adı (Türkçe)").fill(name);
    await page.getByLabel("En çok").fill("2");
    await page.getByLabel("1. seçenek").fill("Tarçın");
    await page.getByLabel("Fark (₺)").first().fill("5");
    await page.getByLabel("2. seçenek").fill("Kakao");
    const products = page.getByRole("group", { name: "Ürünler" });
    await products.getByRole("searchbox", { name: "Ürün ara" }).fill("cortado");
    await products.getByLabel("Cortado").check();
    await page.getByRole("button", { name: "Grubu ekle" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    // A rule between the two new options, then the simulation on Cortado
    await page.getByLabel("1. kural: seçilen").selectOption({ label: "Tarçın" });
    await page.getByLabel("Hedef").first().selectOption({ label: "Kakao" });
    await page.getByLabel("Ziyaretçiye not").first().fill("Tarçınla kakao olmaz.");
    await page.getByRole("button", { name: "Grubu kaydet" }).click();
    await expect(
      page.getByRole("status").filter({ hasText: "Seçenek grubu kaydedildi" }),
    ).toBeVisible();

    const simulation = page.getByRole("region", { name: "Kural benzetimi" });
    await simulation.getByLabel(/^Tarçın/).check();
    await expect(simulation.getByLabel(/^Kakao/)).toBeDisabled();
    await expect(simulation.getByText("Tarçınla kakao olmaz.")).toBeVisible();

    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: "Grubu sil" }).click();
    await expect(page).toHaveURL(/\/panel\/ornek\/secenekler$/);
    await expect(page.getByRole("link", { name: new RegExp(name) })).toHaveCount(0);
  } finally {
    await removePanelUser(manager);
    await removeOptionGroupsNamed("E2E grup");
  }
});
