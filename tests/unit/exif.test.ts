import { describe, expect, it } from "vitest";
import {
  jpegHasMetadata,
  needsManualOrientation,
  orientedSize,
  readJpegOrientation,
  readJpegSofSize,
} from "@/lib/exif";
import { jpegWithOrientation, stillJpeg } from "../fixtures/images";

describe("JPEG EXIF orientation", () => {
  it("defaults to 1 when no EXIF is present", () => {
    expect(readJpegOrientation(stillJpeg())).toBe(1);
    expect(jpegHasMetadata(stillJpeg())).toBe(false);
  });

  it("reads orientations 1 through 8", () => {
    for (const orientation of [1, 2, 3, 4, 5, 6, 7, 8]) {
      const bytes = jpegWithOrientation(orientation);
      expect(readJpegOrientation(bytes)).toBe(orientation);
      expect(jpegHasMetadata(bytes)).toBe(true);
    }
  });

  it("swaps dimensions for orientations 5 through 8", () => {
    expect(orientedSize(16, 8, 1)).toEqual({ width: 16, height: 8 });
    expect(orientedSize(16, 8, 3)).toEqual({ width: 16, height: 8 });
    expect(orientedSize(16, 8, 6)).toEqual({ width: 8, height: 16 });
    expect(orientedSize(16, 8, 8)).toEqual({ width: 8, height: 16 });
  });

  it("reads SOF size from an oriented JPEG and detects a second apply", () => {
    const bytes = jpegWithOrientation(6, 16, 8);
    expect(readJpegSofSize(bytes)).toEqual({ width: 16, height: 8 });
    expect(
      needsManualOrientation({ width: 16, height: 8 }, 6, { width: 16, height: 8 }, false),
    ).toBe(true);
    expect(
      needsManualOrientation({ width: 8, height: 16 }, 6, { width: 16, height: 8 }, false),
    ).toBe(false);
  });
});
