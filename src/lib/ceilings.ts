import type { ResourceCeilings } from "@/types/conversion";

/**
 * Ceilings stay unbounded until Phase 0 browser measurement writes
 * evidence-backed values. Do not treat Infinity as an approved product limit.
 */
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
 * Conservative ceilings derived from Phase 0 browser evidence.
 * Still unmeasured: Playwright could not launch in this WSL environment.
 * See docs/CURRENT-STATE.md.
 */
export const PROPOSED_CEILINGS: ResourceCeilings = {
  ...UNMEASURED_CEILINGS,
};
