import { expect, test, type Page } from "@playwright/test";
import { PAIR_IDS } from "@/types/conversion";
import { stillJpeg, stillPng } from "../fixtures/images";
import { addImageFile, createBrowserSource, expectDownloadNamed } from "./helpers";

const PAIR_CASES = [
  { id: "jpeg-to-png", filename: "offline.jpg", mime: "image/jpeg", output: "offline.png" },
  { id: "jpeg-to-webp", filename: "offline.jpg", mime: "image/jpeg", output: "offline.webp" },
  { id: "png-to-jpeg", filename: "offline.png", mime: "image/png", output: "offline.jpg" },
  { id: "png-to-webp", filename: "offline.png", mime: "image/png", output: "offline.webp" },
  { id: "webp-to-jpeg", filename: "offline.webp", mime: "image/webp", output: "offline.jpg" },
  { id: "webp-to-png", filename: "offline.webp", mime: "image/webp", output: "offline.png" },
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

test("all six pair routes convert from the picker after the network is disabled", async ({ page, context }) => {
  expect(PAIR_CASES.map((item) => item.id)).toEqual([...PAIR_IDS]);

  for (const pair of PAIR_CASES) {
    await context.setOffline(false);
    await page.goto(`/convert/${pair.id}`);
    await page.waitForLoadState("networkidle");
    const buffer = await sourceBuffer(page, pair.mime);
    await context.setOffline(true);
    await addImageFile(page, {
      name: pair.filename,
      mimeType: pair.mime,
      buffer,
    });
    await expectDownloadNamed(page, pair.output);
  }

  await context.setOffline(false);
});
