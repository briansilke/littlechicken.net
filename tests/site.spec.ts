import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const pages = [
  "/",
  "/logic-farm/",
  "/logic-farm/privacy/",
  "/logic-farm/support/",
  "/privacy/",
];

for (const path of pages) {
  test(`${path} has one heading, works and meets WCAG AA`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/Little Chicken/);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations).toEqual([]);
  });

  test(`${path} links only to pages that exist`, async ({ page, request }) => {
    await page.goto(path);
    const hrefs = await page
      .locator("a[href^='/']")
      .evaluateAll((links) =>
        links.map((link) => (link as HTMLAnchorElement).pathname),
      );
    for (const href of new Set(hrefs)) {
      expect((await request.get(href)).status(), href).toBe(200);
    }
  });
}

test("each game links its privacy policy and support from the home page", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("link", { name: "Privacy policy" }).first(),
  ).toHaveAttribute("href", "/logic-farm/privacy/");
  await expect(
    page.getByRole("link", { name: "Support" }).first(),
  ).toHaveAttribute("href", "/logic-farm/support/");
});

test("app-ads.txt is plain text with a record line", async ({ request }) => {
  const response = await request.get("/app-ads.txt");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("text/plain");
  expect(await response.text()).toMatch(
    /^[^#\n]+,[^,\n]+,\s*(DIRECT|RESELLER)/m,
  );
});

test("an unknown address shows the not found page", async ({ page }) => {
  await page.goto("/no-such-page/");
  await expect(page.locator("h1")).toHaveText("Page not found");
});
