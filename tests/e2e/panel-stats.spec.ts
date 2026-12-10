import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { findOverflow, findSmallTargets } from "./checks";
import { createPanelUser, ownClientAddress, removePanelUser, signIn } from "./panel-users";

/** Statistics screens (D-35; SCR-116, SCR-102, REQ-031). Fixture venue; reads only. */
test.beforeEach(async ({ page }) => {
  await ownClientAddress(page);
});

test("SCR-116: a manager changes the range and downloads the scans", async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const manager = await createPanelUser({
    tag: "ist",
    membership: { venue: "ornek", role: "manager" },
  });
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await expect(page.getByText("Bugün okutma")).toBeVisible();
    await page.getByRole("link", { name: "Bütün istatistikler" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "İstatistik" })).toBeVisible();
    await expect(page.getByRole("link", { name: "4 hafta" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await page.getByRole("link", { name: "7 gün" }).click();
    await expect(page).toHaveURL(/aralik=7/);
    await expect(page.getByRole("link", { name: "7 gün" })).toHaveAttribute("aria-current", "page");
    const response = await page.request.get("/panel/ornek/istatistik/csv?aralik=7");
    expect(response.headers()["content-type"]).toContain("text/csv");
    expect(await response.text()).toContain("Gün;Saat;QR;Okutma");
  } finally {
    await removePanelUser(manager);
  }
});

test("SCR-116: staff do not see statistics", async ({ page }) => {
  test.skip(test.info().project.name !== "desktop", "one account flow is enough");
  const staff = await createPanelUser({
    tag: "ist-personel",
    membership: { venue: "ornek", role: "staff" },
  });
  try {
    await signIn(page, staff);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    await expect(page.getByText("Bugün okutma")).toHaveCount(0);
    const response = await page.request.get("/panel/ornek/istatistik/csv");
    expect(response.status()).not.toBe(200);
  } finally {
    await removePanelUser(staff);
  }
});

test("SCR-116: no overflow, targets, axe @responsive", async ({ page }) => {
  const manager = await createPanelUser({
    tag: "ist-gorunum",
    membership: { venue: "ornek", role: "manager" },
  });
  try {
    await signIn(page, manager);
    await expect(page).toHaveURL(/\/panel\/ornek$/);
    for (const path of ["/panel/ornek", "/panel/ornek/istatistik"]) {
      await page.goto(path);
      expect.soft(await findOverflow(page), path).toBeNull();
      expect.soft(await findSmallTargets(page), path).toEqual([]);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag22aa"])
        .analyze();
      expect(
        results.violations
          .filter((v) => v.impact === "serious" || v.impact === "critical")
          .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`),
        path,
      ).toEqual([]);
    }
  } finally {
    await removePanelUser(manager);
  }
});
