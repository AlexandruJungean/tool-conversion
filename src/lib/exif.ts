import { ascii, readUint32BE } from "@/lib/bytes";

export type JpegSegment = {
  marker: number;
  offset: number;
  data: Uint8Array;
};

export function iterateJpegSegments(bytes: Uint8Array): JpegSegment[] {
  const segments: JpegSegment[] = [];
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return segments;
  }
  let offset = 2;
  while (offset + 1 < bytes.length) {
    if (bytes[offset] !== 0xff) {
      break;
    }
    const marker = bytes[offset + 1] ?? 0;
    if (marker === 0xda || marker === 0xd9) {
      break;
    }
    if ((marker >= 0xd0 && marker <= 0xd7) || marker === 0x01 || marker === 0x00) {
      offset += 2;
      continue;
    }
    if (offset + 3 >= bytes.length) {
      break;
    }
    const length = ((bytes[offset + 2] ?? 0) << 8) | (bytes[offset + 3] ?? 0);
    if (length < 2 || offset + 2 + length > bytes.length) {
      break;
    }
    segments.push({
      marker,
      offset,
      data: bytes.subarray(offset + 4, offset + 2 + length),
    });
    offset += 2 + length;
  }
  return segments;
}

function readU16(bytes: Uint8Array, offset: number, littleEndian: boolean): number {
  return littleEndian
    ? (bytes[offset] ?? 0) | ((bytes[offset + 1] ?? 0) << 8)
    : ((bytes[offset] ?? 0) << 8) | (bytes[offset + 1] ?? 0);
}

function readU32(bytes: Uint8Array, offset: number, littleEndian: boolean): number {
  return littleEndian
    ? (bytes[offset] ?? 0) |
        ((bytes[offset + 1] ?? 0) << 8) |
        ((bytes[offset + 2] ?? 0) << 16) |
        ((bytes[offset + 3] ?? 0) << 24)
    : ((bytes[offset] ?? 0) << 24) |
        ((bytes[offset + 1] ?? 0) << 16) |
        ((bytes[offset + 2] ?? 0) << 8) |
        (bytes[offset + 3] ?? 0);
}

export function readJpegOrientation(bytes: Uint8Array): number {
  for (const segment of iterateJpegSegments(bytes)) {
    if (segment.marker !== 0xe1) {
      continue;
    }
    if (ascii(segment.data, 0, 6) !== "Exif\u0000\u0000") {
      continue;
    }
    const tiff = segment.data.subarray(6);
    if (tiff.length < 8) {
      continue;
    }
    const littleEndian = ascii(tiff, 0, 2) === "II";
    const magic = readU16(tiff, 2, littleEndian);
    if (magic !== 42) {
      continue;
    }
    const ifdOffset = readU32(tiff, 4, littleEndian);
    if (ifdOffset + 2 > tiff.length) {
      continue;
    }
    const count = readU16(tiff, ifdOffset, littleEndian);
    for (let index = 0; index < count; index += 1) {
      const entry = ifdOffset + 2 + index * 12;
      const tag = readU16(tiff, entry, littleEndian);
      if (tag !== 0x0112) {
        continue;
      }
      const orientation = readU16(tiff, entry + 8, littleEndian);
      if (orientation >= 1 && orientation <= 8) {
        return orientation;
      }
    }
  }
  return 1;
}

export function jpegHasMetadata(bytes: Uint8Array): boolean {
  return iterateJpegSegments(bytes).some((segment) => {
    if (segment.marker === 0xfe) {
      return true;
    }
    if (segment.marker === 0xe1) {
      const head = ascii(segment.data, 0, 6);
      return head === "Exif\u0000\u0000" || head.startsWith("http:") || ascii(segment.data, 0, 4) === "http";
    }
    if (segment.marker === 0xe2 || segment.marker === 0xed) {
      return true;
    }
    return false;
  });
}

export function pngHasMetadata(bytes: Uint8Array): boolean {
  if (bytes.length < 8) {
    return false;
  }
  let offset = 8;
  while (offset + 12 <= bytes.length) {
    const length = readUint32BE(bytes, offset);
    const type = ascii(bytes, offset + 4, 4);
    if (["eXIf", "tEXt", "iTXt", "zTXt", "tIME"].includes(type)) {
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

export function webpHasMetadata(bytes: Uint8Array): boolean {
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const type = ascii(bytes, offset, 4);
    if (type === "EXIF" || type === "XMP ") {
      return true;
    }
    const size =
      (bytes[offset + 4] ?? 0) |
      ((bytes[offset + 5] ?? 0) << 8) |
      ((bytes[offset + 6] ?? 0) << 16) |
      ((bytes[offset + 7] ?? 0) << 24);
    const next = offset + 8 + size + (size % 2);
    if (next <= offset) {
      break;
    }
    offset = next;
  }
  return false;
}

const JPEG_SOF_MARKERS = new Set([
  0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf,
]);

export function readJpegSofSize(bytes: Uint8Array): { width: number; height: number } | null {
  for (const segment of iterateJpegSegments(bytes)) {
    if (!JPEG_SOF_MARKERS.has(segment.marker) || segment.data.length < 5) {
      continue;
    }
    const height = ((segment.data[1] ?? 0) << 8) | (segment.data[2] ?? 0);
    const width = ((segment.data[3] ?? 0) << 8) | (segment.data[4] ?? 0);
    if (width > 0 && height > 0) {
      return { width, height };
    }
  }
  return null;
}

export function needsManualOrientation(
  bitmap: { width: number; height: number },
  orientation: number,
  sof: { width: number; height: number } | null,
  browserOriented: boolean,
): boolean {
  if (orientation <= 1 || orientation > 8) {
    return false;
  }
  if (sof && orientation >= 5) {
    const swapped = bitmap.width === sof.height && bitmap.height === sof.width;
    const raw = bitmap.width === sof.width && bitmap.height === sof.height;
    if (swapped && sof.width !== sof.height) {
      return false;
    }
    if (raw) {
      return true;
    }
  }
  return !browserOriented;
}

export function orientedSize(
  width: number,
  height: number,
  orientation: number,
): { width: number; height: number } {
  if (orientation >= 5 && orientation <= 8) {
    return { width: height, height: width };
  }
  return { width, height };
}

type DrawContext = {
  translate(x: number, y: number): void;
  rotate(angle: number): void;
  scale(x: number, y: number): void;
  drawImage(image: CanvasImageSource, dx: number, dy: number): void;
};

/** Draw `image` onto a canvas already sized with `orientedSize`. */
export function drawOrientedImage(
  context: DrawContext,
  image: CanvasImageSource & { width: number; height: number },
  orientation: number,
): void {
  const width = image.width;
  const height = image.height;
  switch (orientation) {
    case 2:
      context.translate(width, 0);
      context.scale(-1, 1);
      break;
    case 3:
      context.translate(width, height);
      context.rotate(Math.PI);
      break;
    case 4:
      context.translate(0, height);
      context.scale(1, -1);
      break;
    case 5:
      context.rotate(0.5 * Math.PI);
      context.scale(1, -1);
      break;
    case 6:
      context.rotate(0.5 * Math.PI);
      context.translate(0, -height);
      break;
    case 7:
      context.rotate(0.5 * Math.PI);
      context.translate(width, -height);
      context.scale(-1, 1);
      break;
    case 8:
      context.rotate(-0.5 * Math.PI);
      context.translate(-width, 0);
      break;
    default:
      break;
  }
  context.drawImage(image, 0, 0);
}

export function outputHasSourceMetadata(bytes: Uint8Array, format: "jpeg" | "png" | "webp"): boolean {
  if (format === "jpeg") {
    return jpegHasMetadata(bytes);
  }
  if (format === "png") {
    return pngHasMetadata(bytes);
  }
  return webpHasMetadata(bytes);
}
