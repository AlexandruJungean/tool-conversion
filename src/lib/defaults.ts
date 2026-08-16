/**
 * Encoder defaults. Numeric values are replaced after Phase 0 measurement.
 * Until then they are labeled unapproved and used only for the local harness.
 */
export const UNAPPROVED_ENCODER_DEFAULTS = {
  jpegQuality: 0.8,
  webpQuality: 0.8,
} as const;

export const ENCODER_DEFAULTS = {
  jpegQuality: 0.8,
  webpQuality: 0.8,
  jpegBackground: "#FFFFFF",
} as const;
