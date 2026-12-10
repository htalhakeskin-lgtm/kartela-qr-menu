import { randomUUID } from "node:crypto";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { findOverflow, findSmallInputs, findSmallTargets } from "./checks";
import {
  createPanelUser,
  ownClientAddress,
  removeMenusNamed,
  removePanelUser,
  signIn,
} from "./panel-users";

/** Translations (D-29; SCR-112, REQ-026). Fixture venue (TR + EN + AR); removes what it adds. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-112: a manager translates a menu name into Arabic, written right to left", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "ceviri",
    membership: { venue: "ornek", role: "manager" },
  });
  const name = `E2E çeviri ${randomUUID().slice(0, 6)}`;
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/menuler");
    await page.getByLabel("Menü adı (Türkçe)").fill(name);
    await page.getByRole("button", { name: "Menüyü ekle" }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();

    await page.goto("/panel/ornek/ceviriler?dil=ar&tur=menu");
    await expect(
      page.getByRole("navigation", { name: "Diller" }).getByRole("link", { name: /Arapça/ }),
    ).toHaveAttribute("aria-current", "page");
    const row = page.getByRole("listitem").filter({ hasText: name });
    const input = row.getByLabel("Ad · Arapça");
    await expect(input).toHaveAttribute("dir", "rtl");
    await input.fill("قائمة الاختبار");
    await page.getByRole("button", { name: "Arapça çevirileri kaydet" }).click();
    await expect(page.getByRole("status").filter({ hasText: "1 alan kaydedildi" })).toBeVisible();
    await expect(row).toHaveCount(0); // no longer missing

    await page.getByRole("link", { name: "Tümü", exact: true }).click();
    await expect(
      page.getByRole("listitem").filter({ hasText: name }).getByLabel("Ad · Arapça"),
    ).toHaveValue("قائمة الاختبار");
  } finally {
    await removePanelUser(manager);
    await removeMenusNamed("E2E çeviri");
  }
});

test("SCR-112: no overflow, targets and inputs, axe @responsive", async ({ page }) => {
  const manager = await createPanelUser({
    tag: "ceviri-gorunum",
    membership: { venue: "ornek", role: "manager" },
  });
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/ceviriler?dil=ar&goster=tumu&tur=item");
    await expect(page.getByRole("heading", { level: 1, name: "Çeviriler" })).toBeVisible();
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
