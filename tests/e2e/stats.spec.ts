import { expect, test } from "@playwright/test";

import { venueUrl } from "./routes";

/**
 * Cookieless statistics from the menu page (D-34; REQ-031, BR-IST-001): one scan per tab with
 * its QR context, no cookie set, a missed search counted after the visitor stops typing.
 */
test("BR-IST-001: the menu sends one cookieless scan per tab, with its context", async ({
  page,
  context,
}) => {
  const scan = page.waitForRequest(
    (request) =>
      request.url().endsWith("/api/olay") && request.postData()?.includes('"scan"') === true,
  );
  await page.goto(venueUrl("ornek", "/?b=M1"));
  const request = await scan;
  expect(JSON.parse(request.postData() ?? "{}")).toEqual({
    t: "scan",
    m: "ornek",
    l: "tr",
    b: "M1",
  });
  expect((await request.response())?.status()).toBe(204);

  // a reload in the same tab is not a second scan
  const events: string[] = [];
  page.on("request", (sent) => {
    if (sent.url().endsWith("/api/olay")) events.push(sent.postData() ?? "");
  });
  await page.reload();
  await expect(page.getByRole("main")).toBeVisible();
  expect(events.filter((body) => body.includes('"scan"'))).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test("REQ-031: a search that finds nothing is counted once", async ({ page }) => {
  await page.goto(venueUrl("ornek", "/"));
  await page.getByRole("button", { name: "Ara" }).first().click();
  const miss = page.waitForRequest(
    (request) =>
      request.url().endsWith("/api/olay") && request.postData()?.includes('"miss"') === true,
  );
  await page.getByRole("searchbox").fill("ısırganotu");
  const request = await miss;
  expect(JSON.parse(request.postData() ?? "{}")).toMatchObject({ t: "miss", q: "ısırganotu" });
});
