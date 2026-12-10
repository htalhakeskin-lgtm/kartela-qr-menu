import { randomUUID } from "node:crypto";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { findOverflow, findSmallInputs, findSmallTargets } from "./checks";
import {
  createPanelUser,
  ownClientAddress,
  removeItemsNamed,
  removeMenusNamed,
  removePanelUser,
  signIn,
} from "./panel-users";

/** Bulk prices (D-30; SCR-113, REQ-027). Fixture venue; works in its own section, removes it. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-113: a manager previews a bulk raise, applies it and undoes it", async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "fiyat",
    membership: { venue: "ornek", role: "manager" },
  });
  const tag = randomUUID().slice(0, 6);
  const menu = `E2E fiyat menü ${tag}`;
  const section = `E2E bölüm ${tag}`;
  const item = `E2E fiyat ürün ${tag}`;
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/menuler");
    await page.getByLabel("Menü adı (Türkçe)").fill(menu);
    await page.getByRole("button", { name: "Menüyü ekle" }).click();
    await expect(page.getByRole("heading", { level: 1, name: menu })).toBeVisible();
    await page.getByLabel("Yeni bölümün adı (Türkçe)").fill(section);
    await page.getByRole("button", { name: "Bölüm ekle" }).click();
    await expect(
      page
        .getByRole("region", { name: "Bölümler" })
        .getByRole("paragraph")
        .filter({ hasText: new RegExp(`^${section}$`) }),
    ).toBeVisible();

    await page.goto("/panel/ornek/urunler/yeni");
    await page.getByLabel("Durum").selectOption("published");
    await page.getByLabel("Ad (Türkçe)").fill(item);
    await page.getByLabel("Tutar (₺)").first().fill("90");
    await page.getByLabel(new RegExp(`${section}$`)).check();
    await page.getByRole("button", { name: "Ürünü ekle" }).click();
    await expect(page.getByRole("heading", { level: 1, name: item })).toBeVisible();

    await page.goto("/panel/ornek/fiyatlar");
    await page.getByLabel(new RegExp(`^${section}`)).check();
    await page.getByLabel("Değer").fill("8");
    await expect(page.getByLabel("Yuvarlama")).toHaveValue("up5");
    await page.getByRole("button", { name: "Önizle" }).click();
    const preview = page.getByRole("region", { name: "Önizleme" });
    await expect(preview.getByRole("listitem").filter({ hasText: item })).toContainText(
      "90,00 ₺ → 100,00 ₺",
    );

    // an edited input asks for a new preview before anything can be applied
    await page.getByLabel("Değer").fill("10");
    await expect(page.getByRole("button", { name: /fiyatı güncelle/ })).toHaveCount(0);
    await page.getByLabel("Değer").fill("8");
    await page.getByRole("button", { name: "Önizle" }).click();
    await page.getByRole("button", { name: "1 fiyatı güncelle" }).click();
    await expect(page.getByRole("status")).toContainText("1 fiyat güncellendi");

    await page.getByRole("link", { name: "Geçmişte gör" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Toplu güncelleme · +%8");
    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: "Toplu güncellemeyi geri al" }).click();
    await expect(page.getByRole("status")).toContainText("1 fiyat eski hâline döndü");

    await page.goto(`/panel/ornek/urunler?q=${encodeURIComponent(item)}`);
    await expect(page.getByRole("link", { name: new RegExp(item) })).toContainText(
      /[^0-9]90(,00)?\s₺$/,
    );
  } finally {
    await removePanelUser(manager);
    await removeItemsNamed("E2E fiyat ürün");
    await removeMenusNamed("E2E fiyat menü");
  }
});

test("SCR-113: no overflow, targets and inputs, axe @responsive", async ({ page }) => {
  const manager = await createPanelUser({
    tag: "fiyat-gorunum",
    membership: { venue: "ornek", role: "manager" },
  });
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/fiyatlar");
    await page.getByRole("checkbox").first().check();
    await page.getByLabel("Değer").fill("5");
    await page.getByRole("button", { name: "Önizle" }).click();
    await expect(page.getByRole("region", { name: "Önizleme" })).toBeVisible();
    expect.soft(await findOverflow(page)).toBeNull();
    expect.soft(await findSmallTargets(page)).toEqual([]);
    expect.soft(await findSmallInputs(page)).toEqual([]);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
    ).toEqual([]);
  } finally {
    await removePanelUser(manager);
  }
});
