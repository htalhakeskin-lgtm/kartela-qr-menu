import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import {
  createPanelUser,
  ownClientAddress,
  removeMenusNamed,
  removePanelUser,
  signIn,
} from "./panel-users";

/** Panel menus (D-23; SCR-103, SCR-104). Changes only the fixture venue and removes what it adds. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-103/104: a manager adds a menu with a section, then deletes it", async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "menu",
    membership: { venue: "ornek", role: "manager" },
  });
  const name = `E2E menü ${randomUUID().slice(0, 6)}`;
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.getByRole("complementary").getByRole("link", { name: "Menüler" }).click();
    await page.getByLabel("Menü adı (Türkçe)").fill(name);
    await page.getByText("Cmt", { exact: true }).click();
    await page.getByLabel("1. başlangıç").fill("18:00");
    await page.getByLabel("1. bitiş").fill("23:00");
    await page.getByRole("button", { name: "Menüyü ekle" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    await page.getByLabel("Yeni bölümün adı (Türkçe)").fill("Mezeler");
    await page.getByRole("button", { name: "Bölüm ekle" }).click();
    await expect(
      page
        .getByRole("region", { name: "Bölümler" })
        .getByRole("paragraph")
        .filter({ hasText: /^Mezeler$/ }),
    ).toBeVisible();

    await page.getByRole("link", { name: "← Menüler" }).click();
    await expect(page.getByText("Cmt · 18:00–23:00").first()).toBeVisible();
    await page.getByRole("link", { name: `Düzenle : ${name}` }).click();
    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: "Menüyü sil" }).click();
    await expect(page).toHaveURL(/\/panel\/ornek\/menuler$/);
    await expect(page.getByRole("link", { name: `Düzenle : ${name}` })).toHaveCount(0);
  } finally {
    await removePanelUser(manager);
    await removeMenusNamed("E2E menü");
  }
});
