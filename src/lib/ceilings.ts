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

/** Largest successful decode in Phase 0 (Chromium 151, Firefox 153, mobile Chromium 151). */
export const MEASURED_MAX_DECODED_PIXELS = 4_194_304;
export const MEASURED_MAX_LONGEST_EDGE = 2048;
export const MEASURED_MAX_CONCURRENCY = 2;
export const MEASURED_PROCESSING_TIMEOUT_MS = 8_000;
export const RGBA_BYTES_PER_PIXEL = 4;
/** Source bytes + bitmap + oriented canvas + output buffer. */
export const WORKING_SET_RGBA_BUFFERS = 3;

/**
 * Encoded input may not exceed uncompressed RGBA of the measured pixel
 * ceiling. That bound is derived from the 2048×2048 decode evidence, not
 * from camera JPEGs: a still at the pixel limit cannot usefully be larger
 * than its decoded RGBA, and JS heap samples were a flat 10 MB.
 */
export const DERIVED_MAX_FILE_BYTES = MEASURED_MAX_DECODED_PIXELS * RGBA_BYTES_PER_PIXEL;

export const DERIVED_MAX_PEAK_MEMORY_BYTES =
  DERIVED_MAX_FILE_BYTES +
  MEASURED_MAX_DECODED_PIXELS * RGBA_BYTES_PER_PIXEL * WORKING_SET_RGBA_BUFFERS;

/**
 * Conservative ceilings from Phase 0 Playwright evidence
 * (Chromium 151, Firefox 153, mobile Chromium 151). WebKit was not measured.
 *
 * Pixel/edge values are the largest successful decode (2048×2048).
 * File/batch bytes and estimated peak working set are derived from that
 * pixel ceiling (16 MiB encoded, 64 MiB working set). Peak JS heap was not
 * a reliable signal and is not used as a gate.
 */
export const PROPOSED_CEILINGS: ResourceCeilings = {
  maxFileBytes: DERIVED_MAX_FILE_BYTES,
  maxDecodedPixels: MEASURED_MAX_DECODED_PIXELS,
  maxLongestEdge: MEASURED_MAX_LONGEST_EDGE,
  maxBatchBytes: DERIVED_MAX_FILE_BYTES,
  maxBatchPixels: MEASURED_MAX_DECODED_PIXELS,
  maxConcurrency: MEASURED_MAX_CONCURRENCY,
  processingTimeoutMs: MEASURED_PROCESSING_TIMEOUT_MS,
  maxPeakMemoryBytes: DERIVED_MAX_PEAK_MEMORY_BYTES,
};
