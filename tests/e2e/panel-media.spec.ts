import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";
import sharp from "sharp";

import {
  createPanelUser,
  ownClientAddress,
  removeMediaNamed,
  removePanelUser,
  signIn,
} from "./panel-users";

/** Panel photos (D-28; SCR-111, BR-MDY-001). Fixture venue only; removes what it adds. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-111: a manager uploads a photo, sets its focal point and deletes it", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "medya",
    membership: { venue: "ornek", role: "manager" },
  });
  const alt = `E2E fotoğraf ${randomUUID().slice(0, 6)}`;
  const jpeg = await sharp({
    create: { width: 1600, height: 1200, channels: 3, background: "#8a5a3c" },
  })
    .jpeg()
    .toBuffer();
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.goto("/panel/ornek/medya");
    await page.getByLabel("Fotoğraf", { exact: true }).setInputFiles({
      name: "kahve.jpg",
      mimeType: "image/jpeg",
      buffer: jpeg,
    });
    await page.getByLabel("Alt metin (Türkçe)").fill(alt);
    await page.getByRole("button", { name: "Yükle" }).click();
    await expect(page.getByRole("heading", { level: 1, name: alt })).toBeVisible();
    await expect(page.getByText("1280 × 960 piksel", { exact: false })).toBeVisible();

    await page.getByLabel("Yatay (%)").fill("25");
    await page.getByRole("button", { name: "Fotoğrafı kaydet" }).click();
    await expect(page.getByRole("status").filter({ hasText: "Fotoğraf kaydedildi" })).toBeVisible();

    page.once("dialog", (dialog) => void dialog.accept());
    await page.getByRole("button", { name: "Fotoğrafı sil" }).click();
    await expect(page).toHaveURL(/\/panel\/ornek\/medya$/);
    await expect(page.getByRole("link", { name: new RegExp(alt) })).toHaveCount(0);
  } finally {
    await removePanelUser(manager);
    await removeMediaNamed("E2E fotoğraf");
  }
});
