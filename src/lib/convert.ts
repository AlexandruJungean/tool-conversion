import { toArrayBuffer } from "@/lib/bytes";
import { UNMEASURED_CEILINGS } from "@/lib/ceilings";
import { ENCODER_DEFAULTS } from "@/lib/defaults";
import { readJpegOrientation } from "@/lib/exif";
import { DEFAULT_JPEG_BACKGROUND, FORMATS, getPair } from "@/lib/registry";
import {
  fail,
  gateDecodedSize,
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
): { width: number; height: number } {
  let nextWidth = width;
  let nextHeight = height;
  const widthScale = maxWidth && maxWidth > 0 ? maxWidth / nextWidth : 1;
  const heightScale = maxHeight && maxHeight > 0 ? maxHeight / nextHeight : 1;
  const scale = Math.min(1, widthScale, heightScale);
  if (scale < 1) {
    nextWidth = Math.max(1, Math.round(nextWidth * scale));
    nextHeight = Math.max(1, Math.round(nextHeight * scale));
  }
  return { width: nextWidth, height: nextHeight };
}

async function decodeBitmap(bytes: Uint8Array, mime: string): Promise<ImageBitmap> {
  const blob = new Blob([toArrayBuffer(bytes)], { type: mime });
  try {
    return await createImageBitmap(blob, { imageOrientation: "from-image" });
  } catch {
    return createImageBitmap(blob);
  }
}

export async function convertImage(request: ConvertRequest): Promise<ConvertResult> {
  const pair = getPair(request.pairId);
  const pairError = inspectPair(pair.source, pair.target);
  if (pairError) {
    return { ok: false, error: pairError };
  }

  const ceilings = request.ceilings ?? UNMEASURED_CEILINGS;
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

  let bitmap: ImageBitmap;
  try {
    bitmap = await decodeBitmap(request.bytes, inspected.mime);
  } catch {
    return {
      ok: false,
      error: fail("decode-failed", "The image could not be fully decoded and was not repaired."),
    };
  }

  const sourceWidth = bitmap.width;
  const sourceHeight = bitmap.height;
  const sizeError = gateDecodedSize(sourceWidth, sourceHeight, ceilings);
  if (sizeError) {
    bitmap.close();
    return { ok: false, error: sizeError };
  }

  const outputSize = scaledSize(
    sourceWidth,
    sourceHeight,
    request.options?.maxWidth,
    request.options?.maxHeight,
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

  context.drawImage(bitmap, 0, 0, outputSize.width, outputSize.height);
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
    orientation: pair.source === "jpeg" ? readJpegOrientation(request.bytes) : 1,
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
