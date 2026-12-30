import { expect, type Page, test } from "@playwright/test";

import { venueUrl } from "./routes";

/**
 * The venues' signatures (K-66): the one interaction each theme is built around. What it says must
 * agree with the menu — prices come from the product, picks land in Seçtiklerim — and none of
 * them orders anything.
 */
const tomorrow = (utc: string) =>
  new Date(`${new Date(Date.now() + 86_400_000).toISOString().slice(0, 10)}T${utc}Z`);

const picksButton = (page: Page) =>
  page.getByRole("navigation", { name: "Menü" }).getByRole("button", { name: /Seçtiklerim/ });

test("Kepçe: a compartment serves the next dish and the whole tray goes to Seçtiklerim", async ({
  page,
}) => {
  await page.goto(venueUrl("kepce"));
  const soup = page.getByRole("button", { name: /Çorbalar.*Değiştir/ });
  const before = await soup.textContent();
  await soup.click();
  await expect(soup).not.toHaveText(before ?? "");
  await page.getByRole("button", { name: "Tepsiyi seçtiklerime ekle" }).click();
  await expect(picksButton(page)).toContainText("4");
});

test("Rakım: choosing a height names its coffee", async ({ page }) => {
  await page.goto(venueUrl("rakim"));
  const beans = page.getByRole("group", { name: "Çekirdekler, rakıma göre" });
  await beans.getByRole("button").first().click();
  await expect(beans.getByRole("button").first()).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Çekirdeği incele" }).click();
  await expect(page.getByRole("dialog")).toContainText("Rakım harmanı");
});

test("Merdane: the chosen shape names its sauces", async ({ page }) => {
  await page.goto(venueUrl("merdane"));
  await page.getByRole("button", { name: "Pappardelle" }).click();
  await expect(page.getByRole("button", { name: "Dana ragu", exact: true })).toBeVisible();
});

test("Yosun: the order slip counts pieces into Seçtiklerim", async ({ page }) => {
  await page.goto(venueUrl("yosun"));
  const add = page.getByRole("button", { name: "Artır: Somon nigiri" });
  await add.click();
  await add.click();
  await expect(picksButton(page)).toContainText("2");
});

test("Livar: the scale multiplies the kilo price", async ({ page }) => {
  await page.goto(venueUrl("livar"));
  const scale = page.getByRole("slider");
  // The first move can land before the page is interactive on a busy machine: move it again.
  await expect(async () => {
    await scale.fill("900");
    await scale.fill("1000");
    await expect(page.getByRole("status")).toHaveText("1.450 ₺", { timeout: 500 });
  }).toPass();
  await page.getByRole("button", { name: /^Lüfer.*kilosu/ }).click();
  await expect(page.getByRole("status")).toHaveText("1.900 ₺");
});

test("Makam: a plate comes to the table and goes back", async ({ page }) => {
  await page.goto(venueUrl("makam"));
  const plate = page.getByRole("button", { name: "Haydari", exact: true });
  await plate.click();
  await expect(plate).toHaveAttribute("aria-pressed", "true");
  await expect(picksButton(page)).toContainText("1");
  await plate.click();
  await expect(page.getByText("Sofra henüz boş").filter({ visible: true })).toBeVisible();
});

test("Kıvılcım: bir buçuk changes the price on the skewers", async ({ page }) => {
  await page.goto(venueUrl("kivilcim"));
  const adana = page.getByRole("button", { name: /Adana kebap/ });
  await expect(adana).toContainText("490 ₺");
  await page.getByRole("button", { name: "Bir buçuk" }).click();
  await expect(adana).not.toContainText("490 ₺");
});

test("İmbik: the map holds the alcohol-free drinks only (BR-YSL-004)", async ({ page }) => {
  await page.goto(venueUrl("imbik"));
  const map = page.locator(".imbik-harita");
  await expect(map.getByRole("button")).toHaveCount(4);
  await map.getByRole("button", { name: "Kahve tonik" }).click();
  await expect(page.getByText("Soğuk demleme, tonik").first()).toBeVisible();
});

test("Peksimet: the board puts the next batch first and counts down to it", async ({ page }) => {
  await page.clock.setFixedTime(tomorrow("06:30:00"));
  await page.goto(venueUrl("peksimet"));
  const first = page.locator(".peksimet-tahta li").first();
  // 09:30 in Istanbul: the 10:00 batch is next.
  await expect(first).toContainText("10:00");
  await expect(first).toContainText("30 dk");
});

test("Sahanda: the spread is counted per person, two at least", async ({ page }) => {
  await page.goto(venueUrl("sahanda"));
  await expect(page.getByRole("button", { name: "Bir kişi azalt" })).toBeDisabled();
  await page.getByRole("button", { name: "Bir kişi ekle" }).click();
  await expect(page.getByText("1.740 ₺")).toBeVisible();
});

test("Duble: the stack's price follows the product's own options", async ({ page }) => {
  await page.goto(venueUrl("duble"));
  await page.getByRole("button", { name: /^Üçlü/ }).click();
  await page.getByRole("button", { name: /^Göz yumurta/ }).click();
  await expect(page.getByRole("status")).toHaveText("485 ₺");
  await page.getByRole("button", { name: "Seçtiklerime ekle" }).click();
  await expect(picksButton(page)).toContainText("1");
});

test("Şezlong: the umbrella becomes the page's place", async ({ page }) => {
  await page.goto(venueUrl("sezlong"));
  await page.getByRole("button", { name: "Şezlong 2", exact: true }).click();
  await expect(page).toHaveURL(/[?&]b=S2/);
  await expect(
    page.getByRole("banner").getByText("Şezlong 2").filter({ visible: true }),
  ).toBeVisible();
});

test("Revak: the door card ticks breakfast into Seçtiklerim", async ({ page }) => {
  await page.goto(venueUrl("revak"));
  await page.getByRole("checkbox", { name: "İşaretle: Pankek" }).check();
  await expect(picksButton(page)).toContainText("1");
});

test("Kökten: the bowl's price and allergens follow the choices", async ({ page }) => {
  await page.goto(venueUrl("kokten"));
  await page.getByRole("button", { name: /^Çıtır tofu/ }).click();
  await expect(page.getByRole("status")).toHaveText("430 ₺");
  await expect(page.getByText(/^Alerjen:.*Soya/)).toBeVisible();
});
