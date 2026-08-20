import { expect, test } from "@playwright/test";

test("footer attribution is exact on the public harness page", async ({ page }) => {
  await page.goto("/");
  const footer = page.locator("footer");
  await expect(footer.getByTestId("site-footer-attribution")).toHaveText("Developed by Alexandru Jungean");
  const link = footer.getByRole("link", { name: "Alexandru Jungean" });
  await expect(link).toHaveAttribute("href", "https://alexjungean.com");
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toHaveAttribute("rel", "noopener noreferrer");
});
