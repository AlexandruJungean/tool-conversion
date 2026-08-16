/**
 * Encoder defaults from Phase 0 quality samples on Chromium 151 / Firefox 153.
 * 0.7–0.85 had similar encode times; Firefox JPEG size jumped at 0.92.
 */
export const ENCODER_DEFAULTS = {
  jpegQuality: 0.8,
  webpQuality: 0.8,
  jpegBackground: "#FFFFFF",
} as const;

export function clampQuality(value: number, fallback: number): number {
  if (!Number.isFinite(value)) {
    return fallback;
  }
  return Math.min(1, Math.max(0.1, value));
}
