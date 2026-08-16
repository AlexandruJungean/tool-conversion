import { describe, expect, it } from "vitest";
import {
  DEFAULT_HOMEPAGE_TARGET,
  FORMATS,
  PAIRS,
  PAIR_BY_ID,
  findPair,
  recommendedPair,
  publishedPairs,
  targetsFor,
} from "@/lib/registry";
import { PAIR_IDS } from "@/types/conversion";

describe("typed conversion registry", () => {
  it("contains exactly the six approved directed pairs", () => {
    expect(PAIRS.map((pair) => pair.id)).toEqual([...PAIR_IDS]);
    expect(PAIRS).toHaveLength(6);
    expect(Object.keys(PAIR_BY_ID)).toHaveLength(6);
  });

  it("does not include identity, AVIF, or SVG pairs", () => {
    for (const pair of PAIRS) {
      expect(pair.source).not.toEqual(pair.target);
      expect(pair.source).not.toBe("avif");
      expect(pair.target).not.toBe("avif");
      expect(pair.source).not.toBe("svg");
      expect(pair.target).not.toBe("svg");
    }
    expect(findPair("jpeg", "jpeg")).toBeUndefined();
  });

  it("uses canonical MIME, signatures, and extensions", () => {
    expect(FORMATS.jpeg.canonicalMime).toBe("image/jpeg");
    expect(FORMATS.jpeg.acceptedExtensions).toEqual([".jpg", ".jpeg"]);
    expect(FORMATS.jpeg.outputExtension).toBe(".jpg");
    expect(FORMATS.png.canonicalMime).toBe("image/png");
    expect(FORMATS.png.acceptedExtensions).toEqual([".png"]);
    expect(FORMATS.png.outputExtension).toBe(".png");
    expect(FORMATS.webp.canonicalMime).toBe("image/webp");
    expect(FORMATS.webp.acceptedExtensions).toEqual([".webp"]);
    expect(FORMATS.webp.outputExtension).toBe(".webp");
  });

  it("exposes documented homepage recommended targets", () => {
    expect(DEFAULT_HOMEPAGE_TARGET).toEqual({ jpeg: "webp", png: "webp", webp: "png" });
    expect(recommendedPair("jpeg").id).toBe("jpeg-to-webp");
    expect(recommendedPair("png").id).toBe("png-to-webp");
    expect(recommendedPair("webp").id).toBe("webp-to-png");
    expect(targetsFor("jpeg")).toEqual(["png", "webp"]);
    expect(targetsFor("png")).toEqual(["jpeg", "webp"]);
    expect(targetsFor("webp")).toEqual(["jpeg", "png"]);
  });

  it("publishes only the Phase 1 JPEG → WebP pair route", () => {
    expect(publishedPairs().map((pair) => pair.id)).toEqual(["jpeg-to-webp"]);
  });
});

