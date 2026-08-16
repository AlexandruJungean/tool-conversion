import { describe, expect, it } from "vitest";
import { gateBatchTotals, gateDecodedSize, inspectBytes } from "@/lib/validation";
import { stillPng } from "../fixtures/images";

describe("resource gates", () => {
  it("rejects files above the byte ceiling", () => {
    const png = stillPng();
    const result = inspectBytes(png, { filename: "a.png" }, { maxFileBytes: png.byteLength - 1 });
    expect(result).toMatchObject({ ok: false, error: { code: "over-file-bytes" } });
  });

  it("accepts files at the byte ceiling", () => {
    const png = stillPng();
    const result = inspectBytes(png, { filename: "a.png" }, { maxFileBytes: png.byteLength });
    expect(result).toMatchObject({ ok: true });
  });

  it("rejects decoded pixel and edge overages and accepts the boundary", () => {
    expect(gateDecodedSize(100, 100, { maxDecodedPixels: 10_000, maxLongestEdge: 100 })).toBeNull();
    expect(gateDecodedSize(101, 100, { maxDecodedPixels: 20_000, maxLongestEdge: 100 })).toMatchObject({
      code: "over-longest-edge",
    });
    expect(gateDecodedSize(100, 101, { maxDecodedPixels: 10_000, maxLongestEdge: 200 })).toMatchObject({
      code: "over-decoded-pixels",
    });
  });

  it("rejects batch totals above the ceiling", () => {
    expect(gateBatchTotals({ bytes: 10, pixels: 10 }, { maxBatchBytes: 10, maxBatchPixels: 10 })).toBeNull();
    expect(gateBatchTotals({ bytes: 11, pixels: 10 }, { maxBatchBytes: 10, maxBatchPixels: 10 })).toMatchObject({
      code: "over-batch-bytes",
    });
    expect(gateBatchTotals({ bytes: 10, pixels: 11 }, { maxBatchBytes: 10, maxBatchPixels: 10 })).toMatchObject({
      code: "over-batch-pixels",
    });
  });
});
