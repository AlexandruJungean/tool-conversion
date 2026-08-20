import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const ROUTES = [
  "/",
  "/privacy",
  "/terms",
  "/cookies",
  "/legal",
  "/acceptable-use",
  "/copyright",
  "/disclaimer",
  "/accessibility",
  "/licenses",
  "/security",
  "/convert/jpeg-to-png",
  "/convert/jpeg-to-webp",
  "/convert/png-to-jpeg",
  "/convert/png-to-webp",
  "/convert/webp-to-jpeg",
  "/convert/webp-to-png",
  "/convert/jpeg-to-jpeg",
];

for (const path of ROUTES) {
  test(`${path} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}
