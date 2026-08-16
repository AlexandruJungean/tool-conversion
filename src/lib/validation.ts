import { ascii, decodeUtf8Prefix, extensionOf, readUint32BE, readUint32LE, startsWith } from "@/lib/bytes";
import { FORMATS, JPEG_SIGNATURE, PNG_SIGNATURE, findPair } from "@/lib/registry";
import type {
  ConversionError,
  ImageFormat,
  InspectResult,
  RejectionCode,
  ResourceCeilings,
} from "@/types/conversion";

const SVG_MIME = "image/svg+xml";
const AVIF_MIME = "image/avif";
const AVIF_BRANDS = new Set(["avif", "avis", "avio"]);

export function fail(code: RejectionCode, message: string): ConversionError {
  return { code, message };
}

export function looksLikeSvg(bytes: Uint8Array, mime: string, extension: string | null): boolean {
  if (mime === SVG_MIME || extension === ".svg") {
    return true;
  }
  const prefix = decodeUtf8Prefix(bytes).replace(/^\uFEFF/, "").trimStart();
  if (!prefix) {
    return false;
  }
  return (
    prefix.startsWith("<svg") ||
    prefix.startsWith("<!DOCTYPE svg") ||
    (prefix.startsWith("<?xml") && /<svg[\s>]/i.test(prefix))
  );
}

export function looksLikeAvif(bytes: Uint8Array, mime: string, extension: string | null): boolean {
  if (mime === AVIF_MIME || extension === ".avif") {
    return true;
  }
  if (bytes.length < 16 || ascii(bytes, 4, 4) !== "ftyp") {
    return false;
  }
  const brands: string[] = [ascii(bytes, 8, 4)];
  for (let offset = 16; offset + 4 <= bytes.length && offset < 64; offset += 4) {
    brands.push(ascii(bytes, offset, 4));
  }
  return brands.some((brand) => AVIF_BRANDS.has(brand));
}

export function isJpegSignature(bytes: Uint8Array): boolean {
  return startsWith(bytes, JPEG_SIGNATURE);
}

export function isPngSignature(bytes: Uint8Array): boolean {
  return startsWith(bytes, PNG_SIGNATURE);
}

export function webpContainerStatus(
  bytes: Uint8Array,
): "ok" | "truncated" | "malformed" | "none" {
  if (bytes.length < 12) {
    return ascii(bytes, 0, Math.min(4, bytes.length)) === "RIFF" ? "truncated" : "none";
  }
  if (ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 4) !== "WEBP") {
    return "none";
  }
  const riffSize = readUint32LE(bytes, 4);
  const declaredLength = riffSize + 8;
  if (bytes.length < declaredLength) {
    return "truncated";
  }
  let offset = 12;
  while (offset + 8 <= declaredLength) {
    const size = readUint32LE(bytes, offset + 4);
    const next = offset + 8 + size + (size % 2);
    if (next <= offset || next > declaredLength) {
      return "malformed";
    }
    if (next > bytes.length) {
      return "truncated";
    }
    offset = next;
  }
  return "ok";
}

export function detectSignature(bytes: Uint8Array): ImageFormat | null {
  if (isJpegSignature(bytes)) {
    return "jpeg";
  }
  if (isPngSignature(bytes)) {
    return "png";
  }
  if (webpContainerStatus(bytes) !== "none") {
    return "webp";
  }
  return null;
}

export function pngHasActl(bytes: Uint8Array): boolean {
  if (!isPngSignature(bytes)) {
    return false;
  }
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = readUint32BE(bytes, offset);
    const type = ascii(bytes, offset + 4, 4);
    if (type === "acTL") {
      return true;
    }
    if (type === "IEND") {
      return false;
    }
    const next = offset + 12 + length;
    if (next <= offset) {
      return false;
    }
    offset = next;
  }
  return false;
}

export function iterateWebpChunks(bytes: Uint8Array): Array<{ type: string; offset: number; size: number }> {
  const chunks: Array<{ type: string; offset: number; size: number }> = [];
  if (webpContainerStatus(bytes) === "none") {
    return chunks;
  }
  const declaredLength = readUint32LE(bytes, 4) + 8;
  const limit = Math.min(bytes.length, declaredLength);
  let offset = 12;
  while (offset + 8 <= limit) {
    const type = ascii(bytes, offset, 4);
    const size = readUint32LE(bytes, offset + 4);
    chunks.push({ type, offset, size });
    const next = offset + 8 + size + (size % 2);
    if (next <= offset || next > limit) {
      break;
    }
    offset = next;
  }
  return chunks;
}

export function webpIsAnimated(bytes: Uint8Array): boolean {
  const chunks = iterateWebpChunks(bytes);
  for (const chunk of chunks) {
    if (chunk.type === "ANIM" || chunk.type === "ANMF") {
      return true;
    }
    if (chunk.type === "VP8X" && chunk.offset + 8 < bytes.length) {
      const flags = bytes[chunk.offset + 8] ?? 0;
      if ((flags & 0x02) !== 0) {
        return true;
      }
    }
  }
  return false;
}

export function jpegLooksTruncated(bytes: Uint8Array): boolean {
  if (!isJpegSignature(bytes)) {
    return false;
  }
  if (bytes.length < 4) {
    return true;
  }

  let offset = 2;
  while (offset + 1 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      return true;
    }
    while (offset + 1 < bytes.length && bytes[offset] === 0xff && bytes[offset + 1] === 0xff) {
      offset += 1;
    }
    if (offset + 1 >= bytes.length) {
      return true;
    }
    const marker = bytes[offset + 1] ?? 0;
    if (marker === 0xd9) {
      return false;
    }
    if (marker === 0xda) {
      for (let index = offset + 2; index < bytes.length - 1; index += 1) {
        if (bytes[index] === 0xff && bytes[index + 1] === 0xd9) {
          return false;
        }
      }
      return true;
    }
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) {
      offset += 2;
      continue;
    }
    if (offset + 3 >= bytes.length) {
      return true;
    }
    const length = ((bytes[offset + 2] ?? 0) << 8) | (bytes[offset + 3] ?? 0);
    if (length < 2 || offset + 2 + length > bytes.length) {
      return true;
    }
    offset += 2 + length;
  }
  return true;
}

export function pngLooksTruncated(bytes: Uint8Array): boolean {
  if (!isPngSignature(bytes)) {
    return false;
  }
  if (bytes.length < 20) {
    return true;
  }
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = readUint32BE(bytes, offset);
    const type = ascii(bytes, offset + 4, 4);
    const next = offset + 12 + length;
    if (next > bytes.length) {
      return true;
    }
    if (type === "IEND") {
      return false;
    }
    if (next <= offset) {
      return true;
    }
    offset = next;
  }
  return true;
}

export function inspectBytes(
  bytes: Uint8Array,
  declared: { mime?: string; filename?: string },
  ceilings?: Pick<ResourceCeilings, "maxFileBytes">,
): InspectResult {
  const mime = (declared.mime ?? "").trim().toLowerCase();
  const extension = declared.filename ? extensionOf(declared.filename) : null;

  if (bytes.length === 0) {
    return { ok: false, error: fail("malformed-input", "The file is empty and cannot be converted.") };
  }

  if (looksLikeSvg(bytes, mime, extension)) {
    return {
      ok: false,
      error: fail("svg-rejected", "SVG files are not accepted and are not opened or rendered."),
    };
  }

  if (looksLikeAvif(bytes, mime, extension)) {
    return {
      ok: false,
      error: fail("avif-rejected", "AVIF is unpublished and is rejected without decoding."),
    };
  }

  if (ceilings && bytes.length > ceilings.maxFileBytes) {
    return {
      ok: false,
      error: fail(
        "over-file-bytes",
        `This file is ${bytes.length} bytes, above the ${ceilings.maxFileBytes} byte limit.`,
      ),
    };
  }

  const webpStatus = webpContainerStatus(bytes);
  if (webpStatus === "truncated") {
    return {
      ok: false,
      error: fail("truncated-input", "This WebP file is truncated and cannot be converted."),
    };
  }
  if (webpStatus === "malformed") {
    return {
      ok: false,
      error: fail("malformed-input", "This WebP container length is inconsistent and cannot be converted."),
    };
  }

  const format = detectSignature(bytes);
  if (!format) {
    if (mime && !Object.values(FORMATS).some((spec) => spec.canonicalMime === mime)) {
      return {
        ok: false,
        error: fail("unsupported-format", `The declared type ${mime} is not a supported still-image format.`),
      };
    }
    return {
      ok: false,
      error: fail("signature-mismatch", "The file signature is not a supported JPEG, PNG, or WebP still image."),
    };
  }

  if (format === "jpeg" && jpegLooksTruncated(bytes)) {
    return {
      ok: false,
      error: fail("truncated-input", "This JPEG is truncated and cannot be converted."),
    };
  }
  if (format === "png" && pngLooksTruncated(bytes)) {
    return {
      ok: false,
      error: fail("truncated-input", "This PNG is truncated and cannot be converted."),
    };
  }

  if (format === "png" && pngHasActl(bytes)) {
    return {
      ok: false,
      error: fail("animation-rejected", "Animated PNG (APNG) is rejected. Convert a still image instead."),
    };
  }
  if (format === "webp" && webpIsAnimated(bytes)) {
    return {
      ok: false,
      error: fail("animation-rejected", "Animated WebP is rejected. Convert a still image instead."),
    };
  }

  const spec = FORMATS[format];
  if (mime && mime !== spec.canonicalMime) {
    return {
      ok: false,
      error: fail(
        "mime-mismatch",
        `Declared type ${mime} does not match the ${spec.canonicalMime} file signature.`,
      ),
    };
  }
  if (extension && !spec.acceptedExtensions.includes(extension)) {
    return {
      ok: false,
      error: fail(
        "extension-mismatch",
        `The ${extension} extension does not match the ${spec.label} file signature.`,
      ),
    };
  }

  return {
    ok: true,
    format,
    mime: spec.canonicalMime,
    extension,
    byteLength: bytes.length,
  };
}

export function sourceMismatchError(batchSource: ImageFormat, fileFormat: ImageFormat): ConversionError {
  return fail(
    "source-mismatch",
    `This batch is ${FORMATS[batchSource].label}. This ${FORMATS[fileFormat].label} file stays listed and is not converted.`,
  );
}

export function inspectPair(
  source: ImageFormat,
  target: ImageFormat,
): ConversionError | null {
  if (source === target) {
    return fail("identity-pair", "Same-format conversion is not offered.");
  }
  if (!findPair(source, target)) {
    const sourceLabel = FORMATS[source]?.label ?? source;
    const targetLabel = FORMATS[target]?.label ?? String(target);
    return fail(
      "unregistered-pair",
      `${sourceLabel} → ${targetLabel} is not an approved conversion pair.`,
    );
  }
  return null;
}

export function gateDecodedSize(
  width: number,
  height: number,
  ceilings: Pick<ResourceCeilings, "maxDecodedPixels" | "maxLongestEdge">,
): ConversionError | null {
  const pixels = width * height;
  const edge = Math.max(width, height);
  if (edge > ceilings.maxLongestEdge) {
    return fail(
      "over-longest-edge",
      `The longest edge is ${edge}px, above the ${ceilings.maxLongestEdge}px limit.`,
    );
  }
  if (pixels > ceilings.maxDecodedPixels) {
    return fail(
      "over-decoded-pixels",
      `Decoded size is ${pixels} pixels, above the ${ceilings.maxDecodedPixels} pixel limit.`,
    );
  }
  return null;
}

export function estimatePeakMemoryBytes(fileBytes: number, width: number, height: number): number {
  return fileBytes + width * height * 4 * 3;
}

export function gatePeakMemory(
  estimate: number,
  maxPeakMemoryBytes: number,
): ConversionError | null {
  if (estimate > maxPeakMemoryBytes) {
    return fail(
      "over-peak-memory",
      `Estimated working set is ${estimate} bytes, above the ${maxPeakMemoryBytes} byte limit.`,
    );
  }
  return null;
}

export function gateBatchTotals(
  totals: { bytes: number; pixels: number },
  ceilings: Pick<ResourceCeilings, "maxBatchBytes" | "maxBatchPixels">,
): ConversionError | null {
  if (totals.bytes > ceilings.maxBatchBytes) {
    return fail(
      "over-batch-bytes",
      `This batch is ${totals.bytes} bytes, above the ${ceilings.maxBatchBytes} byte limit.`,
    );
  }
  if (totals.pixels > ceilings.maxBatchPixels) {
    return fail(
      "over-batch-pixels",
      `This batch is ${totals.pixels} pixels, above the ${ceilings.maxBatchPixels} pixel limit.`,
    );
  }
  return null;
}

export function verifyOutputSignature(bytes: Uint8Array, format: ImageFormat): ConversionError | null {
  if (format === "jpeg" && isJpegSignature(bytes)) {
    return null;
  }
  if (format === "png" && isPngSignature(bytes)) {
    return null;
  }
  if (format === "webp" && webpContainerStatus(bytes) === "ok") {
    return null;
  }
  return fail("encoder-fallback", `The encoder did not produce a valid ${FORMATS[format].label} signature.`);
}
