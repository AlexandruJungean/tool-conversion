import { describe, expect, it } from "vitest";
import { clampQuality, ENCODER_DEFAULTS } from "@/lib/defaults";

describe("quality clamp", () => {
  it("clamps to the documented 0.1–1 range and falls back when invalid", () => {
    expect(clampQuality(0.8, ENCODER_DEFAULTS.webpQuality)).toBe(0.8);
    expect(clampQuality(2, ENCODER_DEFAULTS.webpQuality)).toBe(1);
    expect(clampQuality(0, ENCODER_DEFAULTS.jpegQuality)).toBe(0.1);
    expect(clampQuality(Number.NaN, ENCODER_DEFAULTS.jpegQuality)).toBe(0.8);
  });
});
