export const IMAGE_FORMATS = ["jpeg", "png", "webp"] as const;

export type ImageFormat = (typeof IMAGE_FORMATS)[number];

export const PAIR_IDS = [
  "jpeg-to-png",
  "jpeg-to-webp",
  "png-to-jpeg",
  "png-to-webp",
  "webp-to-jpeg",
  "webp-to-png",
] as const;

export type PairId = (typeof PAIR_IDS)[number];

export type RejectionCode =
  | "unsupported-format"
  | "svg-rejected"
  | "avif-rejected"
  | "animation-rejected"
  | "identity-pair"
  | "unregistered-pair"
  | "mime-mismatch"
  | "extension-mismatch"
  | "signature-mismatch"
  | "malformed-input"
  | "truncated-input"
  | "decode-failed"
  | "encode-failed"
  | "encoder-fallback"
  | "capability-failed"
  | "over-file-bytes"
  | "over-decoded-pixels"
  | "over-longest-edge"
  | "over-batch-bytes"
  | "over-batch-pixels"
  | "over-peak-memory"
  | "timeout"
  | "source-mismatch"
  | "cancelled";

export type ConversionError = {
  code: RejectionCode;
  message: string;
};

export type InspectSuccess = {
  ok: true;
  format: ImageFormat;
  mime: string;
  extension: string | null;
  byteLength: number;
};

export type InspectFailure = {
  ok: false;
  error: ConversionError;
};

export type InspectResult = InspectSuccess | InspectFailure;

export type ConvertOptions = {
  jpegBackground?: string;
  quality?: number;
  maxWidth?: number;
  maxHeight?: number;
  lockAspect?: boolean;
};

export type ConvertSuccess = {
  ok: true;
  pairId: PairId;
  blob: Blob;
  bytes: Uint8Array;
  mime: string;
  extension: string;
  width: number;
  height: number;
  sourceWidth: number;
  sourceHeight: number;
  orientation: number;
};

export type ConvertResult = ConvertSuccess | InspectFailure;

export type ProbeResult = {
  pairId: PairId;
  ok: boolean;
  error?: ConversionError;
  outputMime?: string;
  width?: number;
  height?: number;
  elapsedMs: number;
};

export type ResourceCeilings = {
  maxFileBytes: number;
  maxDecodedPixels: number;
  maxLongestEdge: number;
  maxBatchBytes: number;
  maxBatchPixels: number;
  maxConcurrency: number;
  processingTimeoutMs: number;
  maxPeakMemoryBytes: number;
};
