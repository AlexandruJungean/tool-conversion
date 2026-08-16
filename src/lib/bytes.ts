export function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
  if (bytes.length < signature.length) {
    return false;
  }
  return signature.every((value, index) => bytes[index] === value);
}

export function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

export function readUint32BE(bytes: Uint8Array, offset: number): number {
  return (
    ((bytes[offset] ?? 0) << 24) |
    ((bytes[offset + 1] ?? 0) << 16) |
    ((bytes[offset + 2] ?? 0) << 8) |
    (bytes[offset + 3] ?? 0)
  ) >>> 0;
}

export function readUint32LE(bytes: Uint8Array, offset: number): number {
  return (
    (bytes[offset] ?? 0) |
    ((bytes[offset + 1] ?? 0) << 8) |
    ((bytes[offset + 2] ?? 0) << 16) |
    ((bytes[offset + 3] ?? 0) << 24)
  ) >>> 0;
}

export function decodeUtf8Prefix(bytes: Uint8Array, maxBytes = 512): string {
  const slice = bytes.subarray(0, Math.min(bytes.length, maxBytes));
  return new TextDecoder("utf-8", { fatal: false }).decode(slice);
}

export function extensionOf(filename: string): string | null {
  const trimmed = filename.trim();
  if (!trimmed) {
    return null;
  }
  const base = trimmed.split(/[/\\]/).pop() ?? trimmed;
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) {
    return null;
  }
  return `.${base.slice(dot + 1).toLowerCase()}`;
}

export function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

export function hex(bytes: Uint8Array, start = 0, length = bytes.length): string {
  return Array.from(bytes.subarray(start, start + length))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join(" ");
}
