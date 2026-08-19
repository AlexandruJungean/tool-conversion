import { FORMATS, type ConversionPair } from "@/lib/registry";

export function outputFilename(inputName: string, extension: string): string {
  const base = inputName.split(/[/\\]/).pop()?.trim() || "image";
  const dot = base.lastIndexOf(".");
  const stem = (dot > 0 ? base.slice(0, dot) : base).trim() || "image";
  return `${stem}${extension}`;
}

export function zipFilename(pair: ConversionPair): string {
  return `file-conversion-${pair.source}-to-${pair.target}.zip`;
}

export function uniqueOutputName(name: string, taken: Set<string>): string {
  if (!taken.has(name)) {
    taken.add(name);
    return name;
  }
  const dot = name.lastIndexOf(".");
  const stem = (dot > 0 ? name.slice(0, dot) : name) || "image";
  const extension = dot > 0 ? name.slice(dot) : "";
  let index = 2;
  let candidate = `${stem}-${index}${extension}`;
  while (taken.has(candidate)) {
    index += 1;
    candidate = `${stem}-${index}${extension}`;
  }
  taken.add(candidate);
  return candidate;
}

export function acceptAttribute(): string {
  return Object.values(FORMATS)
    .flatMap((spec) => [spec.canonicalMime, ...spec.acceptedExtensions])
    .join(",");
}
