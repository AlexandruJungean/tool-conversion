import { deflateSync } from "node:zlib";
import jpeg from "jpeg-js";
import { PNG_SIGNATURE } from "@/lib/registry";

const CRC_TABLE = new Uint32Array(256);
for (let index = 0; index < 256; index += 1) {
  let value = index;
  for (let bit = 0; bit < 8; bit += 1) {
    value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  }
  CRC_TABLE[index] = value >>> 0;
}

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = (CRC_TABLE[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function u32be(value: number): Uint8Array {
  return Uint8Array.of((value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff);
}

function u32le(value: number): Uint8Array {
  return Uint8Array.of(value & 0xff, (value >>> 8) & 0xff, (value >>> 16) & 0xff, (value >>> 24) & 0xff);
}

function concat(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const typeBytes = new TextEncoder().encode(type);
  const payload = concat([typeBytes, data]);
  return concat([u32be(data.length), payload, u32be(crc32(payload))]);
}

export type RgbaPixel = { r: number; g: number; b: number; a?: number };

export function fillRgba(
  width: number,
  height: number,
  pixelAt: (x: number, y: number) => RgbaPixel,
): Uint8Array {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const pixel = pixelAt(x, y);
      const offset = (y * width + x) * 4;
      data[offset] = pixel.r;
      data[offset + 1] = pixel.g;
      data[offset + 2] = pixel.b;
      data[offset + 3] = pixel.a ?? 255;
    }
  }
  return data;
}

export function cornerMarkerPixels(width: number, height: number): Uint8Array {
  return fillRgba(width, height, (x, y) => {
    if (x === 0 && y === 0) {
      return { r: 255, g: 0, b: 0 };
    }
    if (x === width - 1 && y === 0) {
      return { r: 0, g: 255, b: 0 };
    }
    if (x === 0 && y === height - 1) {
      return { r: 0, g: 0, b: 255 };
    }
    if (x === width - 1 && y === height - 1) {
      return { r: 255, g: 255, b: 0 };
    }
    return { r: 128, g: 128, b: 128 };
  });
}

export function encodePng(width: number, height: number, rgba: Uint8Array, includeActl = false): Uint8Array {
  const rows = new Uint8Array(height * (1 + width * 4));
  for (let y = 0; y < height; y += 1) {
    const dest = y * (1 + width * 4);
    rows[dest] = 0;
    rows.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), dest + 1);
  }

  const ihdr = concat([
    u32be(width),
    u32be(height),
    Uint8Array.of(8, 6, 0, 0, 0),
  ]);

  const chunks = [
    new Uint8Array(PNG_SIGNATURE),
    pngChunk("IHDR", ihdr),
  ];
  if (includeActl) {
    chunks.push(pngChunk("acTL", concat([u32be(2), u32be(0)])));
  }
  chunks.push(pngChunk("IDAT", deflateSync(rows)));
  chunks.push(pngChunk("IEND", new Uint8Array()));
  return concat(chunks);
}

export function stillPng(width = 16, height = 16): Uint8Array {
  return encodePng(width, height, cornerMarkerPixels(width, height));
}

export function alphaPng(width = 32, height = 16): Uint8Array {
  return encodePng(
    width,
    height,
    fillRgba(width, height, (x) => {
      if (x < width / 2) {
        return { r: 255, g: 0, b: 0, a: 0 };
      }
      if (x < width / 2 + 2) {
        return { r: 0, g: 255, b: 0, a: 128 };
      }
      return { r: 0, g: 0, b: 255, a: 255 };
    }),
  );
}

export function apng(width = 8, height = 8): Uint8Array {
  return encodePng(width, height, cornerMarkerPixels(width, height), true);
}

export function encodeJpeg(width: number, height: number, rgba: Uint8Array, quality = 90): Uint8Array {
  const encoded = jpeg.encode({ data: rgba, width, height }, quality);
  return new Uint8Array(encoded.data);
}

function exifApp1(orientation: number): Uint8Array {
  const tiff = new Uint8Array([
    0x49, 0x49, 0x2a, 0x00, 0x08, 0x00, 0x00, 0x00, 0x01, 0x00, 0x12, 0x01, 0x03, 0x00, 0x01, 0x00,
    0x00, 0x00, orientation & 0xff, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00,
  ]);
  const payload = concat([new TextEncoder().encode("Exif\u0000\u0000"), tiff]);
  const length = payload.length + 2;
  return concat([Uint8Array.of(0xff, 0xe1, (length >> 8) & 0xff, length & 0xff), payload]);
}

function commentSegment(text: string): Uint8Array {
  const data = new TextEncoder().encode(text);
  const length = data.length + 2;
  return concat([Uint8Array.of(0xff, 0xfe, (length >> 8) & 0xff, length & 0xff), data]);
}

export function stillJpeg(width = 16, height = 16): Uint8Array {
  return encodeJpeg(width, height, cornerMarkerPixels(width, height));
}

export function jpegWithOrientation(orientation: number, width = 16, height = 16): Uint8Array {
  const jpegBytes = encodeJpeg(width, height, cornerMarkerPixels(width, height));
  const app1 = exifApp1(orientation);
  const comment = commentSegment("phase0-fixture-comment");
  return concat([jpegBytes.subarray(0, 2), app1, comment, jpegBytes.subarray(2)]);
}

export function stillWebpHeader(payloadLength: number): Uint8Array {
  const riffSize = 4 + payloadLength;
  return concat([
    new TextEncoder().encode("RIFF"),
    u32le(riffSize),
    new TextEncoder().encode("WEBP"),
  ]);
}

export function stillWebpStub(extraChunks: Uint8Array[] = []): Uint8Array {
  const vp8 = concat([
    new TextEncoder().encode("VP8 "),
    u32le(10),
    new Uint8Array(10),
  ]);
  const body = concat([vp8, ...extraChunks]);
  return concat([stillWebpHeader(body.length), body]);
}

export function animatedWebpStub(): Uint8Array {
  const anim = concat([new TextEncoder().encode("ANIM"), u32le(6), new Uint8Array(6)]);
  return stillWebpStub([anim]);
}

export function avifStub(): Uint8Array {
  const brands = new TextEncoder().encode("ftypavif");
  const compatible = new TextEncoder().encode("avifmif1");
  const size = 8 + brands.length + compatible.length;
  return concat([u32be(size), brands, compatible]);
}

export function svgStub(): Uint8Array {
  return new TextEncoder().encode(
    '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8"/></svg>',
  );
}

export function xmlSvgStub(): Uint8Array {
  return new TextEncoder().encode(
    '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg"></svg>',
  );
}

export function truncate(bytes: Uint8Array, keep: number): Uint8Array {
  return bytes.subarray(0, keep);
}

export function corruptWebpLength(bytes: Uint8Array): Uint8Array {
  const copy = new Uint8Array(bytes);
  copy[4] = 4;
  copy[5] = 0;
  copy[6] = 0;
  copy[7] = 0;
  return copy;
}

/** RIFF size is large enough for a chunk header, but the chunk claims more bytes than the container. */
export function webpChunkOverflow(): Uint8Array {
  const header = stillWebpHeader(12);
  const chunk = concat([
    new TextEncoder().encode("VP8 "),
    u32le(1000),
    new Uint8Array(4),
  ]);
  return concat([header, chunk]);
}

export function withTrailingPadding(bytes: Uint8Array, extra = 6): Uint8Array {
  const padded = new Uint8Array(bytes.length + extra);
  padded.set(bytes);
  return padded;
}
