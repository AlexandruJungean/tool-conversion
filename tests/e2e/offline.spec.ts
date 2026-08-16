import { expect, test } from "@playwright/test";
import { PAIR_IDS } from "@/types/conversion";
import { convertInPage, createBrowserSource, waitForPhase0 } from "./helpers";

test("all six pairs work after bundled assets load with the network disabled", async ({ page, context }) => {
  await waitForPhase0(page);
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => window.__FILEFLIP_PHASE0__!.preloadWorker());
  await page.waitForTimeout(250);
  await context.setOffline(true);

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
      filename: `offline.${source === "jpeg" ? "jpg" : source}`,
      useWorker: true,
    });
    expect(result.ok, `${pairId}: ${result.message}`).toBe(true);
    expect(result.byteLength).toBeGreaterThan(0);
  }

  await context.setOffline(false);
});
