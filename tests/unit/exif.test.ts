import { describe, expect, it } from "vitest";
import {
  drawOrientedImage,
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

  it("maps mirrored and transposed corners through drawOrientedImage", () => {
    const mapped = (width: number, height: number, orientation: number, x: number, y: number) => {
      let a = 1;
      let b = 0;
      let c = 0;
      let d = 1;
      let e = 0;
      let f = 0;
      const context = {
        translate(tx: number, ty: number) {
          e += a * tx + c * ty;
          f += b * tx + d * ty;
        },
        rotate(angle: number) {
          const cos = Math.cos(angle);
          const sin = Math.sin(angle);
          const nextA = a * cos + c * sin;
          const nextB = b * cos + d * sin;
          const nextC = c * cos - a * sin;
          const nextD = d * cos - b * sin;
          a = nextA;
          b = nextB;
          c = nextC;
          d = nextD;
        },
        scale(sx: number, sy: number) {
          a *= sx;
          b *= sx;
          c *= sy;
          d *= sy;
        },
        drawImage() {
          return undefined;
        },
      };
      drawOrientedImage(
        context,
        { width, height } as CanvasImageSource & { width: number; height: number },
        orientation,
      );
      return {
        x: Math.floor(a * (x + 0.5) + c * (y + 0.5) + e),
        y: Math.floor(b * (x + 0.5) + d * (y + 0.5) + f),
      };
    };

    expect(mapped(16, 8, 2, 0, 0)).toEqual({ x: 15, y: 0 });
    expect(mapped(16, 8, 4, 0, 0)).toEqual({ x: 0, y: 7 });
    expect(mapped(16, 8, 5, 0, 0)).toEqual({ x: 0, y: 0 });
    expect(mapped(16, 8, 6, 0, 0)).toEqual({ x: 7, y: 0 });
    expect(mapped(16, 8, 7, 0, 0)).toEqual({ x: 7, y: 15 });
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
