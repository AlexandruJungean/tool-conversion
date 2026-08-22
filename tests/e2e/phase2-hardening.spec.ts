import { expect, test, type Page } from "@playwright/test";
import { PAIR_COPY } from "@/lib/pair-copy";
import { PAIR_IDS } from "@/types/conversion";
import { jpegWithOrientation, stillJpeg, stillPng } from "../fixtures/images";
import { createBrowserSource } from "./helpers";

const PAIR_CASES = [
  { id: "jpeg-to-png", filename: "shot.jpg", mime: "image/jpeg", output: "shot.png" },
  { id: "jpeg-to-webp", filename: "shot.jpg", mime: "image/jpeg", output: "shot.webp" },
  { id: "png-to-jpeg", filename: "shot.png", mime: "image/png", output: "shot.jpg" },
  { id: "png-to-webp", filename: "shot.png", mime: "image/png", output: "shot.webp" },
  { id: "webp-to-jpeg", filename: "shot.webp", mime: "image/webp", output: "shot.jpg" },
  { id: "webp-to-png", filename: "shot.webp", mime: "image/webp", output: "shot.png" },
] as const;

async function sourceBuffer(page: Page, mime: string): Promise<Buffer> {
  if (mime === "image/jpeg") {
    return Buffer.from(stillJpeg());
  }
  if (mime === "image/png") {
    return Buffer.from(stillPng());
  }
  return Buffer.from(await createBrowserSource(page, "webp"));
}

test("every published pair route converts without an extra click", async ({ page }) => {
  for (const pair of PAIR_CASES) {
    await page.goto(`/convert/${pair.id}`);
    await page.locator("#add-images").setInputFiles({
      name: pair.filename,
      mimeType: pair.mime,
      buffer: await sourceBuffer(page, pair.mime),
    });
    await expect(page.getByText(pair.output)).toBeVisible({ timeout: 15_000 });
    await expect(page.getByRole("link", { name: "Download" })).toBeVisible();
  }
});

test("pair pages keep unique supporting copy", async ({ page }) => {
  const ledes: string[] = [];
  for (const id of PAIR_IDS) {
    await page.goto(`/convert/${id}`);
    const copy = page.getByTestId("pair-copy");
    await expect(copy).toContainText(PAIR_COPY[id].lede);
    await expect(copy).toContainText(PAIR_COPY[id].example);
    await expect(copy).toContainText(PAIR_COPY[id].limitation);
    ledes.push((await copy.innerText()).trim());
  }
  expect(new Set(ledes).size).toBe(PAIR_IDS.length);
});

test("homepage target switch regenerates JPEG to PNG", async ({ page }) => {
  await page.goto("/");
  await page.locator("#add-images").setInputFiles({
    name: "photo.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(stillJpeg()),
  });
  await expect(page.getByText("photo.webp")).toBeVisible({ timeout: 15_000 });
  await page.getByLabel("Conversion target").selectOption("png");
  await expect(page.getByText("photo.png")).toBeVisible({ timeout: 15_000 });
});

test("JPEG background stays visible and a change reprocesses output", async ({ page }) => {
  await page.goto("/convert/png-to-jpeg");
  const background = page.getByLabel("JPEG background");
  await expect(background).toBeVisible();
  await expect(page.getByLabel("Quality")).toBeHidden();

  await page.locator("#add-images").setInputFiles({
    name: "alpha.png",
    mimeType: "image/png",
    buffer: Buffer.from(stillPng()),
  });
  await expect(page.getByText("alpha.jpg")).toBeVisible({ timeout: 15_000 });
  const firstHref = await page.getByRole("link", { name: "Download" }).getAttribute("href");
  expect(firstHref).toBeTruthy();

  await background.fill("#00FF00");
  await expect
    .poll(async () => page.getByRole("link", { name: "Download" }).getAttribute("href"), {
      timeout: 15_000,
    })
    .not.toBe(firstHref);
});

test("pair route focuses Add images and keeps it above the fold", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/convert/jpeg-to-png");
  await expect(page.locator("#add-images")).toBeFocused();

  const zone = page.getByTestId("add-images-zone");
  await expect(zone).toBeInViewport();

  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto("/convert/webp-to-jpeg");
  await expect(page.locator("#add-images")).toBeFocused();
  await expect(page.getByTestId("add-images-zone")).toBeInViewport();
  await expect(page.getByLabel("JPEG background")).toBeVisible();
});

test("pair route applies EXIF orientation in the result row", async ({ page }) => {
  await page.goto("/convert/jpeg-to-png");
  await page.locator("#add-images").setInputFiles({
    name: "oriented.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(jpegWithOrientation(6, 16, 8)),
  });
  await expect(page.getByText("oriented.png · 8×16")).toBeVisible({ timeout: 15_000 });
});

test("homepage can start a new source after the last file is removed", async ({ page }) => {
  await page.goto("/");
  await page.locator("#add-images").setInputFiles({
    name: "a.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(stillJpeg()),
  });
  await expect(page.getByText("a.webp")).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Remove" }).click();
  await page.locator("#add-images").setInputFiles({
    name: "b.png",
    mimeType: "image/png",
    buffer: Buffer.from(stillPng()),
  });
  await expect(page.getByText("b.webp")).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText(/This batch is JPEG/)).toHaveCount(0);
});

test("homepage From and To sit above the drop zone", async ({ page }) => {
  await page.goto("/");
  const from = page.getByLabel("Conversion source");
  const to = page.getByLabel("Conversion target");
  await expect(from).toHaveValue("");
  await expect(to).toBeDisabled();
  const fromBox = await from.boundingBox();
  const zoneBox = await page.getByTestId("add-images-zone").boundingBox();
  expect(fromBox && zoneBox && fromBox.y < zoneBox.y).toBe(true);

  await from.selectOption("jpeg");
  await expect(to).toBeEnabled();
  await expect(to).toHaveValue("webp");
});

test("dragging files over the page shows a drop overlay", async ({ page }) => {
  await page.goto("/");
  const dataTransfer = await page.evaluateHandle(() => {
    const transfer = new DataTransfer();
    transfer.items.add(new File(["x"], "drag.jpg", { type: "image/jpeg" }));
    return transfer;
  });
  await page.dispatchEvent("body", "dragenter", { dataTransfer });
  await expect(page.getByTestId("page-drop-overlay")).toBeVisible();
  await expect(page.getByText("Drop files here")).toBeVisible();
});

test("homepage is the working tool", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("add-images-zone")).toBeInViewport();
  await expect(page.getByRole("link", { name: "File Conversion" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Other tools" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "File Conversion" })).toHaveCount(1);
  await expect(page.getByTestId("home-copy")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Questions" })).toHaveCount(0);
  await expect(page.locator("header").getByRole("link", { name: "Privacy" })).toHaveCount(0);
});

test("reset and remove release previews from the page", async ({ page }) => {
  await page.goto("/convert/jpeg-to-png");
  await page.locator("#add-images").setInputFiles({
    name: "shot.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(stillJpeg()),
  });
  await expect(page.getByRole("link", { name: "Download" })).toBeVisible({ timeout: 15_000 });
  await expect(page.locator("img[alt*='shot']")).toHaveCount(1);

  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("No images yet.")).toBeVisible();
  await expect(page.locator("img[alt*='shot']")).toHaveCount(0);

  await page.locator("#add-images").setInputFiles({
    name: "again.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from(stillJpeg()),
  });
  await expect(page.getByRole("link", { name: "Download" })).toBeVisible({ timeout: 15_000 });
  await page.getByRole("button", { name: "Reset" }).click();
  await expect(page.getByText("No images yet.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Download" })).toHaveCount(0);
});

test("terms page is public and indexable", async ({ page, request }) => {
  const response = await request.get("/terms");
  expect(response.status()).toBe(200);
  expect(await request.get("/llms.txt").then((item) => item.status())).toBe(200);

  await page.goto("/terms");
  await expect(page.getByRole("heading", { name: "Terms" })).toBeVisible();
  await expect(page.locator("article")).toContainText(/provided as is/i);
  await expect(page.getByTestId("site-footer-attribution")).toHaveText(
    "Developed by Alexandru Jungean",
  );
});
