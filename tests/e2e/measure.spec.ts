import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { PAIR_IDS } from "@/types/conversion";
import { convertInPage, createBrowserSource, waitForPhase0 } from "./helpers";

type MemoryInfo = { usedJSHeapSize?: number };

test("records capability, encoder, size, and concurrency measurements", async ({ page, browserName }, testInfo) => {
  test.setTimeout(180_000);
  await waitForPhase0(page);
  const userAgent = await page.evaluate(() => navigator.userAgent);
  const probes = await page.evaluate(() => window.__FILEFLIP_PHASE0__!.probeAll());

  const qualitySamples = [];
  const png = await createBrowserSource(page, "png", 256);
  for (const quality of [0.7, 0.8, 0.85, 0.92]) {
    const started = Date.now();
    const jpeg = await convertInPage(page, {
      pairId: "png-to-jpeg",
      bytes: png,
      mime: "image/png",
      filename: "measure.png",
      quality,
    });
    const webp = await convertInPage(page, {
      pairId: "png-to-webp",
      bytes: png,
      mime: "image/png",
      filename: "measure.png",
      quality,
    });
    qualitySamples.push({
      quality,
      jpegBytes: jpeg.byteLength,
      jpegOk: jpeg.ok,
      webpBytes: webp.byteLength,
      webpOk: webp.ok,
      elapsedMs: Date.now() - started,
    });
  }

  const sizeSamples = [];
  for (const size of [64, 256, 512, 1024, 2048]) {
    const source = await createBrowserSource(page, "png", size);
    const heapBefore = await page.evaluate(() => {
      const memory = (performance as Performance & { memory?: MemoryInfo }).memory;
      return memory?.usedJSHeapSize ?? null;
    });
    const started = Date.now();
    const result = await convertInPage(page, {
      pairId: "png-to-webp",
      bytes: source,
      mime: "image/png",
      filename: `size-${size}.png`,
    });
    const heapAfter = await page.evaluate(() => {
      const memory = (performance as Performance & { memory?: MemoryInfo }).memory;
      return memory?.usedJSHeapSize ?? null;
    });
    sizeSamples.push({
      size,
      sourceBytes: source.byteLength,
      decodedPixels: size * size,
      ok: result.ok,
      message: result.message,
      outputBytes: result.byteLength,
      elapsedMs: Date.now() - started,
      heapBefore,
      heapAfter,
      heapDelta: heapBefore !== null && heapAfter !== null ? heapAfter - heapBefore : null,
    });
  }

  const concurrencySamples = [];
  const batchSource = await createBrowserSource(page, "jpeg", 512);
  for (const concurrency of [1, 2, 4]) {
    const started = Date.now();
    const jobs = Array.from({ length: concurrency }, () =>
      convertInPage(page, {
        pairId: "jpeg-to-png",
        bytes: batchSource,
        mime: "image/jpeg",
        filename: "batch.jpg",
      }),
    );
    const results = await Promise.all(jobs);
    concurrencySamples.push({
      concurrency,
      ok: results.every((item) => item.ok),
      elapsedMs: Date.now() - started,
      failures: results.filter((item) => !item.ok).map((item) => item.message),
    });
  }

  const evidence = {
    recordedAt: new Date().toISOString(),
    browserName,
    project: testInfo.project.name,
    userAgent,
    viewport: testInfo.project.use.viewport,
    probes,
    qualitySamples,
    sizeSamples,
    concurrencySamples,
  };

  const directory = path.join(process.cwd(), "tests/evidence");
  await mkdir(directory, { recursive: true });
  const filename = `measure-${testInfo.project.name}.json`;
  await writeFile(path.join(directory, filename), `${JSON.stringify(evidence, null, 2)}\n`);

  expect(probes.every((item) => item.ok)).toBe(true);
  expect(qualitySamples.every((item) => item.jpegOk && item.webpOk)).toBe(true);
  expect(sizeSamples.every((item) => item.ok)).toBe(true);
  expect(concurrencySamples.every((item) => item.ok)).toBe(true);
  expect(PAIR_IDS).toHaveLength(6);
});
