import { randomUUID } from "node:crypto";

import { expect, test } from "@playwright/test";

import {
  createPanelUser,
  ownClientAddress,
  removePanelUser,
  removeStoriesNamed,
  signIn,
} from "./panel-users";
import { venueUrl } from "./routes";

/** Panel stories (D-27; SCR-110, REQ-025). Fixture venue only; removes what it adds. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-110: a manager writes a story, previews its Markdown and Keşfet shows it", async ({
  page,
}) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "hikaye",
    membership: { venue: "ornek", role: "manager" },
  });
  const title = `E2E hikâye ${randomUUID().slice(0, 6)}`;
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await page.getByRole("link", { name: "Hikâyeler" }).first().click();
    await page.getByRole("link", { name: "Yeni hikâye" }).click();

    await page.getByLabel("Durum").selectOption("published");
    await page.getByLabel("Başlık (Türkçe)").fill(title);
    await page
      .getByLabel("Metin (Türkçe)")
      .fill("## Tencerenin sırrı\n\nKöz biberle **yavaş** pişer.");
    await page.getByRole("button", { name: "Önizleme (Türkçe)" }).click();
    await expect(page.getByRole("heading", { name: "Tencerenin sırrı" })).toBeVisible();
    await page.getByRole("button", { name: "Düzenlemeye dön (Türkçe)" }).click();
    await page.getByRole("button", { name: "Hikâyeyi ekle" }).click();
    await expect(page.getByRole("heading", { level: 1, name: title })).toBeVisible();

    const visitor = await page.context().newPage();
    await visitor.goto(venueUrl("ornek", "/kesfet"));
    await expect(visitor.getByText(title).first()).toBeVisible();
    await visitor.close();
  } finally {
    await removePanelUser(manager);
    await removeStoriesNamed("E2E hikâye");
  }
});
