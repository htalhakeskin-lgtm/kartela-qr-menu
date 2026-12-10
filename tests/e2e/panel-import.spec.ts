import { randomUUID } from "node:crypto";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { findOverflow, findSmallInputs, findSmallTargets } from "./checks";
import {
  createPanelUser,
  ownClientAddress,
  removeItemsNamed,
  removePanelUser,
  signIn,
} from "./panel-users";

/** Product import (D-33; SCR-115, REQ-030, BR-AKT-001). Fixture venue; removes its products. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

const csv = (rows: string[]) => Buffer.from(`\uFEFF${rows.join("\n")}`, "utf-8");

test("BR-AKT-001: a manager previews a file, is stopped by a faulty row, applies the valid ones", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "aktar",
    membership: { venue: "ornek", role: "manager" },
  });
  const prefix = `E2E ${randomUUID().slice(0, 6)}`;
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/ice-aktar");
    await page.getByLabel("Dosya", { exact: true }).setInputFiles({
      name: "menu.csv",
      mimeType: "text/csv",
      buffer: csv([
        "Ad;Bölüm;Tür;Durum;Fiyatlar;Alerjenler",
        `${prefix} çorba;Çorbalar;Yemek;Taslak;95;Süt`,
        `${prefix} hayalet;Olmayan bölüm;Yemek;Taslak;95;`,
      ]),
    });
    await page.getByRole("button", { name: "Yükle ve önizle" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "menu.csv" })).toBeVisible();
    await expect(
      page.getByText("Bölüm bulunamadı (Olmayan bölüm)", { exact: false }),
    ).toBeVisible();

    // all or nothing (default): nothing applied
    await page.getByRole("button", { name: "Uygula" }).click();
    await expect(
      page.getByRole("alert").filter({ hasText: "hiçbir satır uygulanmadı" }),
    ).toBeVisible();

    await page.getByLabel(/Yalnızca geçerli 1 satırı uygula/).check();
    await page.getByRole("button", { name: "Uygula" }).click();
    await expect(page.getByRole("status")).toContainText("Yeni ürün: 1");

    await page.goto(`/panel/ornek/urunler?q=${encodeURIComponent(prefix)}`);
    await expect(page.getByText(`${prefix} çorba`)).toBeVisible();
    await expect(page.getByText(`${prefix} hayalet`)).toHaveCount(0);
  } finally {
    await removePanelUser(manager);
    await removeItemsNamed(prefix);
  }
});

test("SCR-115: the template downloads as CSV", async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "aktar-sablon",
    membership: { venue: "ornek", role: "manager" },
  });
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    const response = await page.request.get("/panel/ornek/ice-aktar/sablon");
    expect(response.headers()["content-type"]).toContain("text/csv");
    expect(await response.text()).toContain("Kod;Ad;Bölüm");
  } finally {
    await removePanelUser(manager);
  }
});

test("SCR-115: no overflow, targets and inputs, axe @responsive", async ({ page }) => {
  const manager = await createPanelUser({
    tag: "aktar-gorunum",
    membership: { venue: "ornek", role: "manager" },
  });
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/ice-aktar");
    await expect(page.getByRole("heading", { level: 1, name: "İçe aktar" })).toBeVisible();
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
