import { describe, expect, it } from "vitest";
import { jpegHasMetadata, readJpegOrientation } from "@/lib/exif";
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
});
