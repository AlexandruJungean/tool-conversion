import { describe, expect, it } from "vitest";
import { createZip } from "@/lib/zip";

describe("client ZIP", () => {
  it("builds a store-method archive with the provided names", () => {
    const zip = createZip([
      { name: "a.webp", bytes: new Uint8Array([1, 2, 3]) },
      { name: "b.webp", bytes: new Uint8Array([4, 5]) },
    ]);
    const text = new TextDecoder("latin1").decode(zip);
    expect(text).toContain("a.webp");
    expect(text).toContain("b.webp");
    expect(zip[0]).toBe(0x50);
    expect(zip[1]).toBe(0x4b);
    expect(zip.byteLength).toBeGreaterThan(60);
  });
});
