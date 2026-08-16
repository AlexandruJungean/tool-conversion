import { expect, test } from "@playwright/test";
import { stillJpeg } from "../fixtures/images";

test("Add images, target, Download, and Remove are keyboard-reachable", async ({ page }) => {
  await page.goto("/convert/jpeg-to-webp");
  await expect(page.locator("#add-images")).toBeFocused();

  await page.locator("#add-images").setInputFiles({
    name: "photo.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(stillJpeg()),
  });
  await expect(page.getByRole("link", { name: "Download" })).toBeVisible({ timeout: 15_000 });

  await page.getByRole("link", { name: "Download" }).focus();
  await expect(page.getByRole("link", { name: "Download" })).toBeFocused();
  await page.getByRole("button", { name: "Remove" }).focus();
  await expect(page.getByRole("button", { name: "Remove" })).toBeFocused();

  await page.goto("/");
  await page.locator("#add-images").setInputFiles({
    name: "home.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(stillJpeg()),
  });
  await expect(page.getByText("home.webp")).toBeVisible({ timeout: 15_000 });
  await page.getByLabel("Conversion target").focus();
  await expect(page.getByLabel("Conversion target")).toBeFocused();
});
