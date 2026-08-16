import { FORMATS, type ConversionPair } from "@/lib/registry";

export function outputFilename(inputName: string, extension: string): string {
  const base = inputName.split(/[/\\]/).pop()?.trim() || "image";
  const dot = base.lastIndexOf(".");
  const stem = (dot > 0 ? base.slice(0, dot) : base).trim() || "image";
  return `${stem}${extension}`;
}

export function zipFilename(pair: ConversionPair): string {
  return `fileflip-${pair.source}-to-${pair.target}.zip`;
}

export function acceptAttribute(): string {
  return Object.values(FORMATS)
    .flatMap((spec) => [spec.canonicalMime, ...spec.acceptedExtensions])
    .join(",");
}
