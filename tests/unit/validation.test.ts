import { describe, expect, it } from "vitest";
import { inspectBytes, inspectPair, sourceMismatchError } from "@/lib/validation";
import {
  alphaPng,
  animatedWebpStub,
  apng,
  avifStub,
  webpChunkOverflow,
  withTrailingPadding,
  jpegWithOrientation,
  stillJpeg,
  stillPng,
  stillWebpStub,
  svgStub,
  truncate,
  xmlSvgStub,
} from "../fixtures/images";

describe("input inspection", () => {
  it("accepts valid still JPEG, PNG, and WebP signatures", () => {
    expect(inspectBytes(stillJpeg(), { mime: "image/jpeg", filename: "a.jpg" })).toMatchObject({
      ok: true,
      format: "jpeg",
    });
    expect(inspectBytes(stillJpeg(), { mime: "image/jpeg", filename: "a.JPEG" })).toMatchObject({
      ok: true,
      format: "jpeg",
    });
    expect(inspectBytes(stillPng(), { mime: "image/png", filename: "a.png" })).toMatchObject({
      ok: true,
      format: "png",
    });
    expect(inspectBytes(stillWebpStub(), { mime: "image/webp", filename: "a.webp" })).toMatchObject({
      ok: true,
      format: "webp",
    });
  });

  it("accepts missing MIME or extension when the signature is valid", () => {
    expect(inspectBytes(stillPng(), { filename: "no-type" })).toMatchObject({ ok: true, format: "png" });
    expect(inspectBytes(stillJpeg(), { mime: "image/jpeg" })).toMatchObject({ ok: true, format: "jpeg" });
    expect(inspectBytes(alphaPng(), {})).toMatchObject({ ok: true, format: "png" });
  });

  it("rejects declared MIME or extension conflicts", () => {
    expect(inspectBytes(stillPng(), { mime: "image/jpeg", filename: "a.png" })).toMatchObject({
      ok: false,
      error: { code: "mime-mismatch" },
    });
    expect(inspectBytes(stillJpeg(), { mime: "image/jpeg", filename: "a.png" })).toMatchObject({
      ok: false,
      error: { code: "extension-mismatch" },
    });
  });

  it("rejects SVG and AVIF without treating them as decodable images", () => {
    expect(inspectBytes(svgStub(), { mime: "image/svg+xml", filename: "a.svg" })).toMatchObject({
      ok: false,
      error: { code: "svg-rejected" },
    });
    expect(inspectBytes(xmlSvgStub(), { filename: "plain.txt" })).toMatchObject({
      ok: false,
      error: { code: "svg-rejected" },
    });
    expect(inspectBytes(avifStub(), { mime: "image/avif", filename: "a.avif" })).toMatchObject({
      ok: false,
      error: { code: "avif-rejected" },
    });
    expect(inspectBytes(avifStub(), {})).toMatchObject({
      ok: false,
      error: { code: "avif-rejected" },
    });
  });

  it("rejects APNG and animated WebP", () => {
    expect(inspectBytes(apng(), { mime: "image/png", filename: "a.png" })).toMatchObject({
      ok: false,
      error: { code: "animation-rejected" },
    });
    expect(inspectBytes(animatedWebpStub(), { mime: "image/webp", filename: "a.webp" })).toMatchObject({
      ok: false,
      error: { code: "animation-rejected" },
    });
  });

  it("rejects truncated and malformed containers", () => {
    expect(inspectBytes(truncate(stillPng(), 20), { filename: "a.png" })).toMatchObject({
      ok: false,
      error: { code: "truncated-input" },
    });
    expect(inspectBytes(truncate(stillJpeg(), 8), { filename: "a.jpg" })).toMatchObject({
      ok: false,
      error: { code: "truncated-input" },
    });
    expect(inspectBytes(truncate(stillWebpStub(), 16), { filename: "a.webp" })).toMatchObject({
      ok: false,
      error: { code: "truncated-input" },
    });
    expect(inspectBytes(webpChunkOverflow(), { filename: "a.webp" })).toMatchObject({
      ok: false,
      error: { code: "malformed-input" },
    });
    expect(inspectBytes(withTrailingPadding(stillWebpStub()), { filename: "a.webp" })).toMatchObject({
      ok: true,
      format: "webp",
    });
    expect(inspectBytes(new Uint8Array(), { filename: "empty.jpg" })).toMatchObject({
      ok: false,
      error: { code: "malformed-input" },
    });
  });

  it("accepts a JPEG that has EOI followed by padding", () => {
    const jpeg = stillJpeg();
    const padded = new Uint8Array(jpeg.length + 6);
    padded.set(jpeg);
    expect(inspectBytes(padded, { mime: "image/jpeg", filename: "a.jpg" })).toMatchObject({
      ok: true,
      format: "jpeg",
    });
  });

  it("rejects identity and unregistered pairs", () => {
    expect(inspectPair("jpeg", "jpeg")).toMatchObject({ code: "identity-pair" });
    expect(inspectPair("jpeg", "png")).toBeNull();
    expect(inspectPair("png", "webp")).toBeNull();
    expect(inspectPair("jpeg", "avif" as typeof import("@/types/conversion").IMAGE_FORMATS[number])).toMatchObject({
      code: "unregistered-pair",
    });
  });

  it("describes mixed-source batch mismatches", () => {
    expect(sourceMismatchError("jpeg", "png")).toMatchObject({ code: "source-mismatch" });
  });

  it("keeps EXIF JPEGs inspectable as still JPEG", () => {
    expect(inspectBytes(jpegWithOrientation(6), { mime: "image/jpeg", filename: "o.jpg" })).toMatchObject({
      ok: true,
      format: "jpeg",
    });
  });
});
