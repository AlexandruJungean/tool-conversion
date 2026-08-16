import {
  IMAGE_FORMATS,
  PAIR_IDS,
  type ImageFormat,
  type PairId,
} from "@/types/conversion";

export const JPEG_SIGNATURE = [0xff, 0xd8, 0xff] as const;
export const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const;

export type FormatSpec = {
  id: ImageFormat;
  label: "JPEG" | "PNG" | "WebP";
  canonicalMime: `image/${"jpeg" | "png" | "webp"}`;
  acceptedExtensions: readonly string[];
  outputExtension: string;
};

export const FORMATS: Record<ImageFormat, FormatSpec> = {
  jpeg: {
    id: "jpeg",
    label: "JPEG",
    canonicalMime: "image/jpeg",
    acceptedExtensions: [".jpg", ".jpeg"],
    outputExtension: ".jpg",
  },
  png: {
    id: "png",
    label: "PNG",
    canonicalMime: "image/png",
    acceptedExtensions: [".png"],
    outputExtension: ".png",
  },
  webp: {
    id: "webp",
    label: "WebP",
    canonicalMime: "image/webp",
    acceptedExtensions: [".webp"],
    outputExtension: ".webp",
  },
};

export type ConversionPair = {
  id: PairId;
  source: ImageFormat;
  target: ImageFormat;
  slug: PairId;
  label: string;
};

function pair(source: ImageFormat, target: ImageFormat): ConversionPair {
  const id = `${source}-to-${target}` as PairId;
  return {
    id,
    source,
    target,
    slug: id,
    label: `${FORMATS[source].label} → ${FORMATS[target].label}`,
  };
}

export const PAIRS: readonly ConversionPair[] = [
  pair("jpeg", "png"),
  pair("jpeg", "webp"),
  pair("png", "jpeg"),
  pair("png", "webp"),
  pair("webp", "jpeg"),
  pair("webp", "png"),
] as const;

export const PAIR_BY_ID: Record<PairId, ConversionPair> = Object.fromEntries(
  PAIRS.map((item) => [item.id, item]),
) as Record<PairId, ConversionPair>;

export const DEFAULT_HOMEPAGE_TARGET: Record<ImageFormat, ImageFormat> = {
  jpeg: "webp",
  png: "webp",
  webp: "png",
};

export const DEFAULT_JPEG_BACKGROUND = "#FFFFFF";

/** Phase 1 publishes this pair route only. The homepage still uses the full registry. */
export const PUBLISHED_PAIR_IDS = ["jpeg-to-webp"] as const satisfies readonly PairId[];

export function isPublishedPairId(value: string): value is PairId {
  return (PUBLISHED_PAIR_IDS as readonly string[]).includes(value);
}

export function publishedPairs(): ConversionPair[] {
  return PAIRS.filter((item) => isPublishedPairId(item.id));
}

export function isImageFormat(value: string): value is ImageFormat {
  return (IMAGE_FORMATS as readonly string[]).includes(value);
}

export function isPairId(value: string): value is PairId {
  return (PAIR_IDS as readonly string[]).includes(value);
}

export function getPair(id: PairId): ConversionPair {
  return PAIR_BY_ID[id];
}

export function findPair(
  source: ImageFormat,
  target: ImageFormat,
): ConversionPair | undefined {
  return PAIRS.find((item) => item.source === source && item.target === target);
}

export function targetsFor(source: ImageFormat): ImageFormat[] {
  return PAIRS.filter((item) => item.source === source).map((item) => item.target);
}

export function recommendedPair(source: ImageFormat): ConversionPair {
  const target = DEFAULT_HOMEPAGE_TARGET[source];
  const found = findPair(source, target);
  if (!found) {
    throw new Error(`Missing recommended pair for ${source}`);
  }
  return found;
}

export function pairCount(): number {
  return PAIRS.length;
}
