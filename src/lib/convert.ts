import { toArrayBuffer } from "@/lib/bytes";
import { PROPOSED_CEILINGS } from "@/lib/ceilings";
import { ENCODER_DEFAULTS } from "@/lib/defaults";
import {
  drawOrientedImage,
  needsManualOrientation,
  orientedSize,
  readJpegOrientation,
  readJpegSofSize,
} from "@/lib/exif";
import { DEFAULT_JPEG_BACKGROUND, FORMATS, getPair } from "@/lib/registry";
import {
  fail,
  estimatePeakMemoryBytes,
  gateBatchTotals,
  gateDecodedSize,
  gatePeakMemory,
  inspectBytes,
  inspectPair,
  verifyOutputSignature,
} from "@/lib/validation";
import type {
  ConvertOptions,
  ConvertResult,
  ImageFormat,
  PairId,
  ResourceCeilings,
} from "@/types/conversion";

export type ConvertRequest = {
  pairId: PairId;
  bytes: Uint8Array;
  mime?: string;
  filename?: string;
  options?: ConvertOptions;
  ceilings?: ResourceCeilings;
  batchSoFar?: { bytes: number; pixels: number };
};

type AnyCanvas = OffscreenCanvas | HTMLCanvasElement;

function createCanvas(width: number, height: number): AnyCanvas {
  if (typeof OffscreenCanvas !== "undefined") {
    return new OffscreenCanvas(width, height);
  }
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  throw new Error("Canvas is unavailable in this environment.");
}

async function canvasToBlob(
  canvas: AnyCanvas,
  type: string,
  quality?: number,
): Promise<Blob> {
  if ("convertToBlob" in canvas) {
    return canvas.convertToBlob({ type, quality });
  }
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error("Canvas toBlob returned empty output."));
        }
      },
      type,
      quality,
    );
  });
}

function parseHexColor(value: string): string {
  const hex = value.trim();
  if (!/^#([0-9a-fA-F]{6})$/.test(hex)) {
    return DEFAULT_JPEG_BACKGROUND;
  }
  return hex.toUpperCase();
}

function scaledSize(
  width: number,
  height: number,
  maxWidth?: number,
  maxHeight?: number,
  lockAspect = true,
): { width: number; height: number } {
  let nextWidth = width;
  let nextHeight = height;
  if (lockAspect) {
    const widthScale = maxWidth && maxWidth > 0 ? maxWidth / nextWidth : 1;
    const heightScale = maxHeight && maxHeight > 0 ? maxHeight / nextHeight : 1;
    const scale = Math.min(1, widthScale, heightScale);
    if (scale < 1) {
      nextWidth = Math.max(1, Math.round(nextWidth * scale));
      nextHeight = Math.max(1, Math.round(nextHeight * scale));
    }
    return { width: nextWidth, height: nextHeight };
  }
  if (maxWidth && maxWidth > 0 && nextWidth > maxWidth) {
    nextWidth = Math.round(maxWidth);
  }
  if (maxHeight && maxHeight > 0 && nextHeight > maxHeight) {
    nextHeight = Math.round(maxHeight);
  }
  return { width: Math.max(1, nextWidth), height: Math.max(1, nextHeight) };
}

type DecodedBitmap = {
  bitmap: ImageBitmap;
  browserOriented: boolean;
};

async function tryCreateBitmap(
  blob: Blob,
  imageOrientation: "none" | "from-image",
): Promise<ImageBitmap | null> {
  try {
    return await createImageBitmap(blob, { imageOrientation });
  } catch {
    return null;
  }
}

function samplePixel(bitmap: ImageBitmap, x: number, y: number): string {
  const canvas = createCanvas(1, 1);
  const context = canvas.getContext("2d") as
    | OffscreenCanvasRenderingContext2D
    | CanvasRenderingContext2D
    | null;
  if (!context) {
    return "";
  }
  context.drawImage(bitmap, x, y, 1, 1, 0, 0, 1, 1);
  const data = context.getImageData(0, 0, 1, 1).data;
  return `${data[0] ?? 0},${data[1] ?? 0},${data[2] ?? 0}`;
}

function bitmapsDiffer(left: ImageBitmap, right: ImageBitmap): boolean {
  if (left.width !== right.width || left.height !== right.height) {
    return true;
  }
  const points = [
    [0, 0],
    [left.width - 1, 0],
    [0, left.height - 1],
    [left.width - 1, left.height - 1],
  ] as const;
  return points.some(([x, y]) => samplePixel(left, x, y) !== samplePixel(right, x, y));
}

async function decodeBitmap(bytes: Uint8Array, mime: string): Promise<DecodedBitmap> {
  const blob = new Blob([toArrayBuffer(bytes)], { type: mime });
  const raw = await tryCreateBitmap(blob, "none");
  const oriented = await tryCreateBitmap(blob, "from-image");
  if (raw && oriented) {
    const browserOriented = !bitmapsDiffer(raw, oriented);
    if (browserOriented) {
      raw.close();
      return { bitmap: oriented, browserOriented: true };
    }
    oriented.close();
    return { bitmap: raw, browserOriented: false };
  }
  if (raw) {
    return { bitmap: raw, browserOriented: false };
  }
  if (oriented) {
    return { bitmap: oriented, browserOriented: true };
  }
  return { bitmap: await createImageBitmap(blob), browserOriented: false };
}

export async function convertImage(request: ConvertRequest): Promise<ConvertResult> {
  const pair = getPair(request.pairId);
  const pairError = inspectPair(pair.source, pair.target);
  if (pairError) {
    return { ok: false, error: pairError };
  }

  const ceilings = request.ceilings ?? PROPOSED_CEILINGS;
  const inspected = inspectBytes(
    request.bytes,
    { mime: request.mime, filename: request.filename },
    ceilings,
  );
  if (!inspected.ok) {
    return inspected;
  }
  if (inspected.format !== pair.source) {
    return {
      ok: false,
      error: fail(
        "unregistered-pair",
        `This file is ${FORMATS[inspected.format].label}, not ${FORMATS[pair.source].label}.`,
      ),
    };
  }

  let decoded: DecodedBitmap;
  try {
    decoded = await decodeBitmap(request.bytes, inspected.mime);
  } catch {
    return {
      ok: false,
      error: fail("decode-failed", "The image could not be fully decoded and was not repaired."),
    };
  }

  const bitmap = decoded.bitmap;
  const orientation = pair.source === "jpeg" ? readJpegOrientation(request.bytes) : 1;
  const sof = pair.source === "jpeg" ? readJpegSofSize(request.bytes) : null;
  const applyOrientation = needsManualOrientation(
    bitmap,
    orientation,
    sof,
    decoded.browserOriented,
  );
  const visual = applyOrientation
    ? orientedSize(bitmap.width, bitmap.height, orientation)
    : { width: bitmap.width, height: bitmap.height };
  const sourceWidth = visual.width;
  const sourceHeight = visual.height;
  const sizeError = gateDecodedSize(sourceWidth, sourceHeight, ceilings);
  if (sizeError) {
    bitmap.close();
    return { ok: false, error: sizeError };
  }

  const peakError = gatePeakMemory(
    estimatePeakMemoryBytes(request.bytes.byteLength, sourceWidth, sourceHeight),
    ceilings.maxPeakMemoryBytes,
  );
  if (peakError) {
    bitmap.close();
    return { ok: false, error: peakError };
  }

  const batchError = gateBatchTotals(
    {
      bytes: (request.batchSoFar?.bytes ?? 0) + request.bytes.byteLength,
      pixels: (request.batchSoFar?.pixels ?? 0) + sourceWidth * sourceHeight,
    },
    ceilings,
  );
  if (batchError) {
    bitmap.close();
    return { ok: false, error: batchError };
  }

  const outputSize = scaledSize(
    sourceWidth,
    sourceHeight,
    request.options?.maxWidth,
    request.options?.maxHeight,
    request.options?.lockAspect !== false,
  );

  let canvas: AnyCanvas;
  let context: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D | null;
  try {
    canvas = createCanvas(outputSize.width, outputSize.height);
    context = canvas.getContext("2d", { alpha: pair.target !== "jpeg" }) as
      | OffscreenCanvasRenderingContext2D
      | CanvasRenderingContext2D
      | null;
  } catch {
    bitmap.close();
    return {
      ok: false,
      error: fail("capability-failed", "This browser cannot allocate a canvas for conversion."),
    };
  }

  if (!context) {
    bitmap.close();
    return {
      ok: false,
      error: fail("capability-failed", "This browser cannot create a 2D canvas context."),
    };
  }

  if (pair.target === "jpeg") {
    context.fillStyle = parseHexColor(request.options?.jpegBackground ?? ENCODER_DEFAULTS.jpegBackground);
    context.fillRect(0, 0, outputSize.width, outputSize.height);
  } else {
    context.clearRect(0, 0, outputSize.width, outputSize.height);
  }

  if (applyOrientation) {
    let oriented: AnyCanvas;
    try {
      oriented = createCanvas(sourceWidth, sourceHeight);
    } catch {
      bitmap.close();
      return {
        ok: false,
        error: fail("capability-failed", "This browser cannot allocate a canvas for conversion."),
      };
    }
    const orientedContext = oriented.getContext("2d", { alpha: true }) as
      | OffscreenCanvasRenderingContext2D
      | CanvasRenderingContext2D
      | null;
    if (!orientedContext) {
      bitmap.close();
      return {
        ok: false,
        error: fail("capability-failed", "This browser cannot create a 2D canvas context."),
      };
    }
    drawOrientedImage(orientedContext, bitmap, orientation);
    context.drawImage(oriented, 0, 0, outputSize.width, outputSize.height);
  } else {
    context.drawImage(bitmap, 0, 0, outputSize.width, outputSize.height);
  }
  bitmap.close();

  const targetSpec = FORMATS[pair.target];
  const quality =
    pair.target === "jpeg"
      ? (request.options?.quality ?? ENCODER_DEFAULTS.jpegQuality)
      : pair.target === "webp"
        ? (request.options?.quality ?? ENCODER_DEFAULTS.webpQuality)
        : undefined;

  let blob: Blob;
  try {
    blob = await canvasToBlob(canvas, targetSpec.canonicalMime, quality);
  } catch {
    return {
      ok: false,
      error: fail("encode-failed", `Encoding to ${targetSpec.label} failed.`),
    };
  }

  if (blob.type && blob.type !== targetSpec.canonicalMime) {
    return {
      ok: false,
      error: fail(
        "encoder-fallback",
        `The encoder produced ${blob.type || "an empty type"} instead of ${targetSpec.canonicalMime}.`,
      ),
    };
  }

  const outputBytes = new Uint8Array(await blob.arrayBuffer());
  if (outputBytes.byteLength === 0) {
    return {
      ok: false,
      error: fail("encode-failed", `Encoding to ${targetSpec.label} produced an empty file.`),
    };
  }

  const signatureError = verifyOutputSignature(outputBytes, pair.target);
  if (signatureError) {
    return { ok: false, error: signatureError };
  }

  const verifiedBlob =
    blob.type === targetSpec.canonicalMime
      ? blob
      : new Blob([toArrayBuffer(outputBytes)], { type: targetSpec.canonicalMime });

  return {
    ok: true,
    pairId: pair.id,
    blob: verifiedBlob,
    bytes: outputBytes,
    mime: targetSpec.canonicalMime,
    extension: targetSpec.outputExtension,
    width: outputSize.width,
    height: outputSize.height,
    sourceWidth,
    sourceHeight,
    orientation,
  };
}

export function qualityFor(target: ImageFormat, override?: number): number | undefined {
  if (target === "png") {
    return undefined;
  }
  if (override !== undefined) {
    return override;
  }
  return target === "jpeg" ? ENCODER_DEFAULTS.jpegQuality : ENCODER_DEFAULTS.webpQuality;
}
