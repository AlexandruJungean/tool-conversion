import type { ResourceCeilings } from "@/types/conversion";

export const UNMEASURED_CEILINGS: ResourceCeilings = {
  maxFileBytes: Number.POSITIVE_INFINITY,
  maxDecodedPixels: Number.POSITIVE_INFINITY,
  maxLongestEdge: Number.POSITIVE_INFINITY,
  maxBatchBytes: Number.POSITIVE_INFINITY,
  maxBatchPixels: Number.POSITIVE_INFINITY,
  maxConcurrency: Number.POSITIVE_INFINITY,
  processingTimeoutMs: Number.POSITIVE_INFINITY,
  maxPeakMemoryBytes: Number.POSITIVE_INFINITY,
};

/**
 * Conservative ceilings from Phase 0 Playwright evidence
 * (Chromium 151, Firefox 153, mobile Chromium 151). WebKit was not measured.
 *
 * Pixel/edge values are the largest successful decode (2048×2048). A
 * photographic per-file byte ceiling was not established: synthetic canvas
 * sources were ≤ 88,730 bytes and no byte-exhaustion failure was observed.
 * Peak JS heap was not a reliable signal (Chromium reported a flat 10 MB).
 */
export const PROPOSED_CEILINGS: ResourceCeilings = {
  maxFileBytes: Number.POSITIVE_INFINITY,
  maxDecodedPixels: 4_194_304,
  maxLongestEdge: 2048,
  maxBatchBytes: Number.POSITIVE_INFINITY,
  maxBatchPixels: 4_194_304,
  maxConcurrency: 2,
  processingTimeoutMs: 8_000,
  maxPeakMemoryBytes: Number.POSITIVE_INFINITY,
};
