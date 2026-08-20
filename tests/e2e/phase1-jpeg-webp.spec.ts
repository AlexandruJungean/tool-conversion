import { expect, test } from "@playwright/test";
import { stillJpeg, stillPng } from "../fixtures/images";

test("homepage detects JPEG and converts to WebP without an extra click", async ({ page }) => {
  await page.goto("/");
  await page.locator("#add-images").setInputFiles({
    name: "photo.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(stillJpeg()),
  });
  await expect(page.getByText("photo.webp")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("link", { name: "Download" })).toBeVisible();
  await expect(page.getByLabel("Conversion target")).toHaveValue("webp");
});

test("pair route starts JPEG → WebP automatically and keeps a mixed PNG as a mismatch", async ({ page }) => {
  await page.goto("/convert/jpeg-to-webp");
  await expect(page.getByRole("heading", { name: "Convert JPEG → WebP" })).toBeVisible();
  await page.locator("#add-images").setInputFiles([
    { name: "one.jpg", mimeType: "image/jpeg", buffer: Buffer.from(stillJpeg()) },
    { name: "two.png", mimeType: "image/png", buffer: Buffer.from(stillPng()) },
  ]);
  await expect(page.getByText("one.webp")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/This batch is JPEG/)).toBeVisible();
});

test("identity and non-registry pair routes are real 404s and stay out of the sitemap", async ({
  page,
  request,
}) => {
  const published = await request.get("/convert/png-to-jpeg");
  expect(published.status()).toBe(200);

  const identity = await request.get("/convert/jpeg-to-jpeg");
  expect(identity.status()).toBe(404);

  await page.goto("/convert/jpeg-to-jpeg");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.locator("header").getByRole("link", { name: "File Conversion" })).toHaveAttribute(
    "href",
    "/",
  );

  const avif = await request.get("/convert/jpeg-to-avif");
  expect(avif.status()).toBe(404);

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  const body = await sitemap.text();
  expect(body).toContain("/convert/jpeg-to-webp");
  expect(body).toContain("/convert/png-to-jpeg");
  expect(body).toContain("/terms");
  expect(body).toContain("/privacy");
  expect(body).toContain("/cookies");
  expect(body).toContain("/legal");
  expect(body).not.toContain("/convert/jpeg-to-jpeg");
  expect(body).not.toContain("/convert/jpeg-to-avif");
});

test("privacy, terms, and pair pages include the footer contract", async ({ page }) => {
  for (const path of ["/privacy", "/terms", "/convert/jpeg-to-webp"]) {
    await page.goto(path);
    const footer = page.locator("footer");
    await expect(footer.getByTestId("site-footer-attribution")).toHaveText(
      "Developed by Alexandru Jungean",
    );
    await expect(footer.getByRole("link", { name: "Alexandru Jungean" })).toHaveAttribute(
      "href",
      "https://alexjungean.com",
    );
  }
});
