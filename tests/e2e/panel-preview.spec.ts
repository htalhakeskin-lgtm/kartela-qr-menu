import { randomUUID } from "node:crypto";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { findOverflow } from "./checks";
import { createPanelUser, ownClientAddress, removePanelUser, signIn } from "./panel-users";

/** Preview without saving (D-36; REQ-032, SCR-120). Fixture venue; writes nothing. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("REQ-032: an unsaved product shows in the theme's phone frame and is not saved", async ({
  page,
}) => {
  const manager = await createPanelUser({
    tag: "onizle",
    membership: { venue: "ornek", role: "manager" },
  });
  const name = `Önizleme ${randomUUID().slice(0, 6)}`;
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/urunler/yeni");
    await page.getByLabel("Ad (Türkçe)").fill(name);
    await page.getByLabel("Tutar (₺)").first().fill("88");
    await page.getByRole("button", { name: "Önizle" }).click();

    const dialog = page.getByRole("dialog", { name: /Önizleme/ });
    await expect(dialog).toBeVisible();
    const frame = page.frameLocator("iframe[title='Ziyaretçinin telefonunda ürün']");
    await expect(frame.getByRole("dialog", { name }).first()).toBeVisible();
    await expect(frame.getByText("88").first()).toBeVisible();
    expect.soft(await findOverflow(page)).toBeNull();
    const results = await new AxeBuilder({ page })
      .include("dialog")
      .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
      .analyze();
    expect(
      results.violations
        .filter((v) => v.impact === "serious" || v.impact === "critical")
        .map((v) => v.id),
    ).toEqual([]);

    // a faulty value is reported, nothing is drawn
    await dialog.getByRole("button", { name: "Kapat" }).click();
    await page.getByLabel("Tutar (₺)").first().fill("on iki");
    await page.getByRole("button", { name: "Önizle" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "işaretli alanları" })).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Kapat" }).click();

    await page.goto(`/panel/ornek/urunler?q=${encodeURIComponent(name)}`);
    await expect(page.getByText(name)).toHaveCount(0);
  } finally {
    await removePanelUser(manager);
  }
});

test("SCR-120: the preview page may be framed only by its own origin and is never indexed", async ({
  request,
}) => {
  test.skip(test.info().project.name !== "desktop", "headers once");
  const response = await request.get("/m/ornek/onizleme");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-security-policy"]).toContain("frame-ancestors 'self'");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  const menu = await request.get("/m/ornek/");
  expect(menu.headers()["content-security-policy"]).not.toContain("frame-ancestors 'self'");
});
