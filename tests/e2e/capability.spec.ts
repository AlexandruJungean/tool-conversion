import { expect, test, type Page } from "@playwright/test";
import { PAIR_IDS } from "@/types/conversion";
import { stillJpeg, stillPng } from "../fixtures/images";
import { addImageFile, createBrowserSource, downloadOutput, expectDownloadNamed } from "./helpers";

const PAIR_CASES = [
  { id: "jpeg-to-png", filename: "probe.jpg", mime: "image/jpeg", output: "probe.png" },
  { id: "jpeg-to-webp", filename: "probe.jpg", mime: "image/jpeg", output: "probe.webp" },
  { id: "png-to-jpeg", filename: "probe.png", mime: "image/png", output: "probe.jpg" },
  { id: "png-to-webp", filename: "probe.png", mime: "image/png", output: "probe.webp" },
  { id: "webp-to-jpeg", filename: "probe.webp", mime: "image/webp", output: "probe.jpg" },
  { id: "webp-to-png", filename: "probe.webp", mime: "image/webp", output: "probe.png" },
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

function hexPrefix(bytes: Buffer, length: number): string {
  return [...bytes.subarray(0, length)].map((value) => value.toString(16).padStart(2, "0")).join(" ");
}

test("each pair route decodes and encodes with a matching output signature", async ({ page }) => {
  expect(PAIR_CASES.map((item) => item.id)).toEqual([...PAIR_IDS]);

  for (const pair of PAIR_CASES) {
    await page.goto(`/convert/${pair.id}`);
    await addImageFile(page, {
      name: pair.filename,
      mimeType: pair.mime,
      buffer: await sourceBuffer(page, pair.mime),
    });
    await expectDownloadNamed(page, pair.output);
    const output = await downloadOutput(page);
    expect(output.byteLength).toBeGreaterThan(0);
    if (pair.id.endsWith("jpeg")) {
      expect(hexPrefix(output, 3)).toBe("ff d8 ff");
    } else if (pair.id.endsWith("png")) {
      expect(hexPrefix(output, 4)).toBe("89 50 4e 47");
    } else {
      expect(hexPrefix(output, 4)).toBe("52 49 46 46");
    }
  }
});
