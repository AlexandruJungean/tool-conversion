import { expect, type Page, type Request } from "@playwright/test";
import type { Phase0SerializedResult } from "@/lib/phase0";
import type { PairId } from "@/types/conversion";

export function toBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("base64");
}

export async function waitForPhase0(page: Page): Promise<void> {
  await page.goto("/?e2e-harness=1");
  await page.waitForFunction(
    () => window.__FILEFLIP_PHASE0__?.ready === true && window.__FILEFLIP_PHASE0__?.workerReady === true,
  );
}

export async function convertInPage(
  page: Page,
  input: {
    pairId: PairId;
    bytes: Uint8Array;
    mime?: string;
    filename?: string;
    jpegBackground?: string;
    quality?: number;
    useWorker?: boolean;
    ceilings?: {
      maxFileBytes?: number;
      maxDecodedPixels?: number;
      maxLongestEdge?: number;
    };
  },
): Promise<Phase0SerializedResult> {
  return page.evaluate(async (payload) => {
    const api = window.__FILEFLIP_PHASE0__;
    if (!api) {
      throw new Error("Phase 0 API is not mounted.");
    }
    const binary = atob(payload.b64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    return api.convertSerialized({
      pairId: payload.pairId,
      bytes,
      mime: payload.mime,
      filename: payload.filename,
      useWorker: payload.useWorker,
      options: {
        jpegBackground: payload.jpegBackground,
        quality: payload.quality,
      },
      ceilings: payload.ceilings
        ? {
            maxFileBytes: payload.ceilings.maxFileBytes ?? Number.POSITIVE_INFINITY,
            maxDecodedPixels: payload.ceilings.maxDecodedPixels ?? Number.POSITIVE_INFINITY,
            maxLongestEdge: payload.ceilings.maxLongestEdge ?? Number.POSITIVE_INFINITY,
            maxBatchBytes: Number.POSITIVE_INFINITY,
            maxBatchPixels: Number.POSITIVE_INFINITY,
            maxConcurrency: Number.POSITIVE_INFINITY,
            processingTimeoutMs: Number.POSITIVE_INFINITY,
            maxPeakMemoryBytes: Number.POSITIVE_INFINITY,
          }
        : undefined,
    });
  }, { ...input, b64: toBase64(input.bytes) });
}

export async function inspectInPage(
  page: Page,
  bytes: Uint8Array,
  declared: { mime?: string; filename?: string },
) {
  return page.evaluate(
    ({ b64, declared: nextDeclared }) => {
      const api = window.__FILEFLIP_PHASE0__;
      if (!api) {
        throw new Error("Phase 0 API is not mounted.");
      }
      const binary = atob(b64);
      const values = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        values[index] = binary.charCodeAt(index);
      }
      return api.inspect(values, nextDeclared);
    },
    { b64: toBase64(bytes), declared },
  );
}

export async function readPixelInPage(
  page: Page,
  bytes: Uint8Array,
  mime: string,
  x: number,
  y: number,
) {
  return page.evaluate(
    async ({ b64, mime: nextMime, x: nextX, y: nextY }) => {
      const api = window.__FILEFLIP_PHASE0__;
      if (!api) {
        throw new Error("Phase 0 API is not mounted.");
      }
      const binary = atob(b64);
      const values = new Uint8Array(binary.length);
      for (let index = 0; index < binary.length; index += 1) {
        values[index] = binary.charCodeAt(index);
      }
      return api.readPixel(values, nextMime, nextX, nextY);
    },
    { b64: toBase64(bytes), mime, x, y },
  );
}

export async function addImageFile(
  page: Page,
  file: { name: string; mimeType: string; buffer: Buffer },
): Promise<void> {
  await page.locator("#add-images").setInputFiles(file);
}

export async function expectDownloadNamed(page: Page, name: string): Promise<void> {
  await expect(page.getByText(name)).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole("link", { name: "Download" })).toBeVisible();
}

export async function downloadOutput(page: Page): Promise<Buffer> {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("link", { name: "Download" }).click(),
  ]);
  const stream = await download.createReadStream();
  if (!stream) {
    throw new Error("Download stream was not available.");
  }
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

export function isSameOrigin(url: string, origin: string): boolean {
  return url.startsWith(origin) || url.startsWith("blob:") || url.startsWith("data:");
}

export function assertNoSensitivePayload(request: Request, markers: string[]): void {
  const haystack = [
    request.url(),
    request.headers()["content-type"] ?? "",
    request.headers()["referer"] ?? "",
    request.postData() ?? "",
  ].join(" ");
  for (const marker of markers) {
    expect(haystack, `request leaked marker ${marker}`).not.toContain(marker);
  }
}

export async function createBrowserSource(
  page: Page,
  format: "jpeg" | "png" | "webp",
  size = 16,
): Promise<Uint8Array> {
  const b64 = await page.evaluate(async ({ format: nextFormat, size: nextSize }) => {
    const canvas = document.createElement("canvas");
    canvas.width = nextSize;
    canvas.height = nextSize;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) {
      throw new Error("2D context unavailable.");
    }
    context.clearRect(0, 0, nextSize, nextSize);
    context.fillStyle = "rgba(255, 0, 0, 0.4)";
    context.fillRect(0, 0, nextSize / 2, nextSize);
    context.fillStyle = "#0000ff";
    context.fillRect(nextSize / 2, 0, nextSize / 2, nextSize);
    const mime = nextFormat === "jpeg" ? "image/jpeg" : nextFormat === "png" ? "image/png" : "image/webp";
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((value) => (value ? resolve(value) : reject(new Error("toBlob failed"))), mime);
    });
    if (blob.type && blob.type !== mime) {
      throw new Error(`Encoder fallback to ${blob.type}`);
    }
    const buffer = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (const byte of buffer) {
      binary += String.fromCharCode(byte);
    }
    return btoa(binary);
  }, { format, size });
  return Uint8Array.from(Buffer.from(b64, "base64"));
}
