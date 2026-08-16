import { expect, test } from "@playwright/test";
import { outputHasSourceMetadata } from "@/lib/exif";
import {
  alphaPng,
  animatedWebpStub,
  apng,
  avifStub,
  jpegWithOrientation,
  stillJpeg,
  stillPng,
  svgStub,
  truncate,
} from "../fixtures/images";
import { convertInPage, readPixelInPage, waitForPhase0 } from "./helpers";

function fromBase64(value: string | undefined): Uint8Array {
  expect(value).toBeTruthy();
  return Uint8Array.from(Buffer.from(value!, "base64"));
}

function near(value: number, expected: number, tolerance: number): void {
  expect(Math.abs(value - expected)).toBeLessThanOrEqual(tolerance);
}

test.describe("browser conversion contract", () => {
  test.beforeEach(async ({ page }) => {
    await waitForPhase0(page);
  });

  test("applies JPEG orientation and strips metadata", async ({ page }) => {
    const source = jpegWithOrientation(6, 16, 8);
    expect(outputHasSourceMetadata(source, "jpeg")).toBe(true);

    const result = await convertInPage(page, {
      pairId: "jpeg-to-png",
      bytes: source,
      mime: "image/jpeg",
      filename: "oriented.jpg",
    });
    expect(result.ok, result.message).toBe(true);
    expect(result.width).toBe(8);
    expect(result.height).toBe(16);

    const output = fromBase64(result.bytesBase64);
    expect(outputHasSourceMetadata(output, "png")).toBe(false);

    const topRight = await readPixelInPage(page, output, "image/png", 7, 0);
    near(topRight.r, 255, 45);
    near(topRight.g, 0, 45);
    near(topRight.b, 0, 45);

    const mirrors = [
      { orientation: 2, width: 16, height: 8, x: 0, y: 0, r: 0, g: 255, b: 0 },
      { orientation: 4, width: 16, height: 8, x: 0, y: 0, r: 0, g: 0, b: 255 },
      { orientation: 5, width: 8, height: 16, x: 0, y: 0, r: 255, g: 0, b: 0 },
      { orientation: 7, width: 8, height: 16, x: 0, y: 0, r: 255, g: 255, b: 0 },
    ] as const;
    for (const item of mirrors) {
      const mirrored = await convertInPage(page, {
        pairId: "jpeg-to-png",
        bytes: jpegWithOrientation(item.orientation, 16, 8),
        mime: "image/jpeg",
        filename: `oriented-${item.orientation}.jpg`,
      });
      expect(mirrored.ok, mirrored.message).toBe(true);
      expect(mirrored.width).toBe(item.width);
      expect(mirrored.height).toBe(item.height);
      const pixel = await readPixelInPage(
        page,
        fromBase64(mirrored.bytesBase64),
        "image/png",
        item.x,
        item.y,
      );
      near(pixel.r, item.r, 45);
      near(pixel.g, item.g, 45);
      near(pixel.b, item.b, 45);
    }

    expect(await page.evaluate(() => window.__FILEFLIP_PHASE0__!.objectUrlCount())).toBeGreaterThan(0);
    await page.evaluate(() => window.__FILEFLIP_PHASE0__!.revokeAll());
    expect(await page.evaluate(() => window.__FILEFLIP_PHASE0__!.objectUrlCount())).toBe(0);
  });

  test("preserves PNG/WebP alpha and flattens JPEG onto the selected background", async ({ page }) => {
    const source = alphaPng();

    const webpOut = await convertInPage(page, {
      pairId: "png-to-webp",
      bytes: source,
      mime: "image/png",
      filename: "alpha.png",
    });
    expect(webpOut.ok, webpOut.message).toBe(true);
    const webpBytes = fromBase64(webpOut.bytesBase64);
    const leftWebp = await readPixelInPage(page, webpBytes, "image/webp", 2, 8);
    expect(leftWebp.a).toBeLessThan(25);

    const white = await convertInPage(page, {
      pairId: "png-to-jpeg",
      bytes: source,
      mime: "image/png",
      filename: "alpha.png",
      jpegBackground: "#FFFFFF",
    });
    expect(white.ok, white.message).toBe(true);
    const whitePixel = await readPixelInPage(page, fromBase64(white.bytesBase64), "image/jpeg", 2, 8);
    near(whitePixel.r, 255, 24);
    near(whitePixel.g, 255, 24);
    near(whitePixel.b, 255, 24);

    const green = await convertInPage(page, {
      pairId: "png-to-jpeg",
      bytes: source,
      mime: "image/png",
      filename: "alpha.png",
      jpegBackground: "#00FF00",
    });
    expect(green.ok, green.message).toBe(true);
    const greenPixel = await readPixelInPage(page, fromBase64(green.bytesBase64), "image/jpeg", 2, 8);
    near(greenPixel.g, 255, 36);
    expect(greenPixel.r).toBeLessThan(45);
    expect(greenPixel.b).toBeLessThan(45);
  });

  test("rejects animation, AVIF, SVG, and truncated input in the browser", async ({ page }) => {
    const cases = [
      { bytes: apng(), mime: "image/png", filename: "a.png", pairId: "png-to-jpeg" as const, code: "animation-rejected" },
      {
        bytes: animatedWebpStub(),
        mime: "image/webp",
        filename: "a.webp",
        pairId: "webp-to-png" as const,
        code: "animation-rejected",
      },
      { bytes: avifStub(), mime: "image/avif", filename: "a.avif", pairId: "png-to-jpeg" as const, code: "avif-rejected" },
      { bytes: svgStub(), mime: "image/svg+xml", filename: "a.svg", pairId: "png-to-jpeg" as const, code: "svg-rejected" },
      {
        bytes: truncate(stillPng(), 24),
        mime: "image/png",
        filename: "a.png",
        pairId: "png-to-jpeg" as const,
        code: "truncated-input",
      },
      {
        bytes: truncate(stillJpeg(), 10),
        mime: "image/jpeg",
        filename: "a.jpg",
        pairId: "jpeg-to-png" as const,
        code: "truncated-input",
      },
    ];

    for (const item of cases) {
      const result = await convertInPage(page, item);
      expect(result.ok, item.filename).toBe(false);
      expect(result.code).toBe(item.code);
    }
  });
});
