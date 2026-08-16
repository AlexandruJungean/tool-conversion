import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";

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

function concat(parts: Uint8Array[]): Uint8Array {
  const out = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const payload = concat([new TextEncoder().encode(type), data]);
  return concat([u32be(data.length), payload, u32be(crc32(payload))]);
}

function encodePng(width: number, height: number, rgba: Uint8Array): Uint8Array {
  const rows = new Uint8Array(height * (1 + width * 4));
  for (let y = 0; y < height; y += 1) {
    const dest = y * (1 + width * 4);
    rows[dest] = 0;
    rows.set(rgba.subarray(y * width * 4, (y + 1) * width * 4), dest + 1);
  }
  const ihdr = concat([u32be(width), u32be(height), Uint8Array.of(8, 6, 0, 0, 0)]);
  return concat([
    Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", deflateSync(rows)),
    pngChunk("IEND", new Uint8Array()),
  ]);
}

function paint(width: number, height: number): Uint8Array {
  const data = new Uint8Array(width * height * 4);
  const brandX0 = Math.round(width * 0.18);
  const brandX1 = Math.round(width * 0.82);
  const brandY0 = Math.round(height * 0.28);
  const brandY1 = Math.round(height * 0.72);
  const accentY0 = Math.round(height * 0.72);
  const accentY1 = Math.round(height * 0.78);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      const brand = x >= brandX0 && x < brandX1 && y >= brandY0 && y < brandY1;
      const accent = x >= brandX0 && x < brandX1 && y >= accentY0 && y < accentY1;
      data[offset] = brand ? 103 : accent ? 16 : 34;
      data[offset + 1] = brand ? 139 : accent ? 185 : 34;
      data[offset + 2] = brand ? 158 : accent ? 129 : 34;
      data[offset + 3] = 255;
    }
  }
  return data;
}

const root = path.resolve(process.cwd(), "public");
mkdirSync(root, { recursive: true });
for (const file of [
  { name: "icon.png", width: 32, height: 32 },
  { name: "apple-touch-icon.png", width: 180, height: 180 },
  { name: "og.png", width: 1200, height: 630 },
]) {
  writeFileSync(path.join(root, file.name), encodePng(file.width, file.height, paint(file.width, file.height)));
}
console.log("Wrote icon.png, apple-touch-icon.png, og.png to public/");
