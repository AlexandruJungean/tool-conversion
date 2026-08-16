import { expect, test } from "@playwright/test";
import { PAIR_IDS } from "@/types/conversion";
import { convertInPage, createBrowserSource, waitForPhase0 } from "./helpers";

test("runtime probes decode and encode all six registry pairs", async ({ page }) => {
  await waitForPhase0(page);
  const results = await page.evaluate(() => window.__FILEFLIP_PHASE0__!.probeAll());
  expect(results.map((item) => item.pairId)).toEqual([...PAIR_IDS]);
  for (const result of results) {
    expect(result, result.error?.message).toMatchObject({ ok: true });
    expect(result.outputMime).toMatch(/^image\/(jpeg|png|webp)$/);
  }
});

test("worker path encodes each pair with a matching output signature", async ({ page }) => {
  await waitForPhase0(page);

  const sources = {
    jpeg: await createBrowserSource(page, "jpeg"),
    png: await createBrowserSource(page, "png"),
    webp: await createBrowserSource(page, "webp"),
  };

  for (const pairId of PAIR_IDS) {
    const source = pairId.startsWith("jpeg") ? "jpeg" : pairId.startsWith("png") ? "png" : "webp";
    const result = await convertInPage(page, {
      pairId,
      bytes: sources[source],
      mime: source === "jpeg" ? "image/jpeg" : source === "png" ? "image/png" : "image/webp",
      filename: `probe.${source === "jpeg" ? "jpg" : source}`,
      useWorker: true,
    });
    expect(result.ok, `${pairId}: ${result.message}`).toBe(true);
    expect(result.byteLength).toBeGreaterThan(0);
    if (pairId.endsWith("jpeg")) {
      expect(result.mime).toBe("image/jpeg");
      expect(result.extension).toBe(".jpg");
      expect(result.signatureHex?.startsWith("ff d8 ff")).toBe(true);
    } else if (pairId.endsWith("png")) {
      expect(result.mime).toBe("image/png");
      expect(result.extension).toBe(".png");
      expect(result.signatureHex?.startsWith("89 50 4e 47")).toBe(true);
    } else {
      expect(result.mime).toBe("image/webp");
      expect(result.extension).toBe(".webp");
      expect(result.signatureHex?.startsWith("52 49 46 46")).toBe(true);
    }
  }
});
