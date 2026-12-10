import { randomUUID } from "node:crypto";

import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { findOverflow, findSmallInputs, findSmallTargets } from "./checks";
import {
  createPanelUser,
  ownClientAddress,
  removeContextsInZone,
  removePanelUser,
  signIn,
} from "./panel-users";

/** QR contexts and cards (D-31; SCR-114, SCR-012, REQ-028). Fixture venue; removes its rows. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-114: a manager adds a range of tables, edits one and opens the signed cards", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "qr",
    membership: { venue: "ornek", role: "manager" },
  });
  const zone = `E2E ${randomUUID().slice(0, 6)}`;
  const first = String(800 + Math.floor(Math.random() * 90));
  const last = String(Number(first) + 2);
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/qr");
    await page.getByLabel("İlk numara").fill(first);
    await page.getByLabel("Son numara").fill(last);
    await page
      .getByRole("region", { name: "Numaralı aralık ekle" })
      .getByLabel("Bölge (isteğe bağlı)")
      .fill(zone);
    await page.getByRole("button", { name: "Aralığı ekle" }).click();
    await expect(page.getByRole("status").filter({ hasText: "3 kayıt eklendi." })).toBeVisible();

    const row = page.getByRole("listitem").filter({ hasText: `Masa ${first} · ${zone}` });
    await expect(row).toContainText(`M${first}`);
    await row.getByText("Düzenle").click();
    await expect(row.getByRole("img", { name: new RegExp(`\\?b=M${first}$`) })).toBeVisible();
    await row.getByLabel("Kod").fill(`T${first}`);
    await row.getByRole("button", { name: "Kaydet" }).click();
    await expect(row.getByRole("status")).toHaveText("Kaydedildi.");
    await expect(page.getByRole("listitem").filter({ hasText: `T${first}` })).toHaveCount(1);

    const popup = page.waitForEvent("popup");
    await page.getByRole("link", { name: /Kartları aç/ }).click();
    const cards = await popup;
    await expect(cards.getByRole("heading", { level: 1 })).toContainText("QR");
    await expect(cards.getByText(`Masa ${first}`, { exact: true })).toBeVisible();
    await expect(cards.getByRole("img", { name: new RegExp(`\\?b=T${first}$`) })).toBeVisible();
    await expect(cards.getByRole("button", { name: "Yazdır" })).toBeVisible();

    // a forged or missing signature shows no codes
    await cards.goto(cards.url().replace(/imza=[^&]+/, "imza=9999999999.x"));
    await expect(cards.getByRole("heading", { name: "Bağlantının süresi doldu" })).toBeVisible();
    await expect(cards.getByRole("img")).toHaveCount(0);
  } finally {
    await removePanelUser(manager);
    await removeContextsInZone(zone);
  }
});

test("SCR-114: the signed card page sends no referrer and is not indexed", async ({ request }) => {
  const response = await request.get("/m/ornek/yazdir/qr?imza=1.x");
  expect(response.headers()["referrer-policy"]).toBe("no-referrer");
  expect(response.headers()["x-robots-tag"]).toContain("noindex");
  expect(response.headers()["cache-control"]).toContain("no-store");
});

test("SCR-114: no overflow, targets and inputs, axe @responsive", async ({ page }) => {
  const manager = await createPanelUser({
    tag: "qr-gorunum",
    membership: { venue: "ornek", role: "manager" },
  });
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/qr");
    await expect(page.getByRole("heading", { level: 1, name: "QR ve bağlamlar" })).toBeVisible();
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
