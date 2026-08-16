import { describe, expect, it } from "vitest";
import {
  DERIVED_MAX_FILE_BYTES,
  DERIVED_MAX_PEAK_MEMORY_BYTES,
  PROPOSED_CEILINGS,
} from "@/lib/ceilings";
import {
  estimatePeakMemoryBytes,
  gateBatchTotals,
  gateDecodedSize,
  gatePeakMemory,
  inspectBytes,
} from "@/lib/validation";
import { stillJpeg, stillPng } from "../fixtures/images";

function paddedJpeg(length: number): Uint8Array {
  const jpeg = stillJpeg();
  const bytes = new Uint8Array(length);
  bytes.set(jpeg);
  return bytes;
}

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

  it("enforces the derived 16 MiB file and batch ceilings on both sides of the boundary", () => {
    expect(PROPOSED_CEILINGS.maxFileBytes).toBe(DERIVED_MAX_FILE_BYTES);
    expect(PROPOSED_CEILINGS.maxBatchBytes).toBe(DERIVED_MAX_FILE_BYTES);
    expect(inspectBytes(paddedJpeg(DERIVED_MAX_FILE_BYTES), { filename: "a.jpg" }, PROPOSED_CEILINGS)).toMatchObject({
      ok: true,
    });
    expect(
      inspectBytes(paddedJpeg(DERIVED_MAX_FILE_BYTES + 1), { filename: "a.jpg" }, PROPOSED_CEILINGS),
    ).toMatchObject({ ok: false, error: { code: "over-file-bytes" } });
    expect(
      gateBatchTotals(
        { bytes: DERIVED_MAX_FILE_BYTES, pixels: 16 },
        { maxBatchBytes: PROPOSED_CEILINGS.maxBatchBytes, maxBatchPixels: PROPOSED_CEILINGS.maxBatchPixels },
      ),
    ).toBeNull();
    expect(
      gateBatchTotals(
        { bytes: DERIVED_MAX_FILE_BYTES + 1, pixels: 16 },
        { maxBatchBytes: PROPOSED_CEILINGS.maxBatchBytes, maxBatchPixels: PROPOSED_CEILINGS.maxBatchPixels },
      ),
    ).toMatchObject({ code: "over-batch-bytes" });
  });

  it("rejects an estimated working set above the derived peak-memory ceiling", () => {
    const atLimit = estimatePeakMemoryBytes(DERIVED_MAX_FILE_BYTES, 2048, 2048);
    expect(atLimit).toBe(DERIVED_MAX_PEAK_MEMORY_BYTES);
    expect(gatePeakMemory(atLimit, DERIVED_MAX_PEAK_MEMORY_BYTES)).toBeNull();
    expect(gatePeakMemory(atLimit + 1, DERIVED_MAX_PEAK_MEMORY_BYTES)).toMatchObject({
      code: "over-peak-memory",
    });
  });
});
