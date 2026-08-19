import { describe, expect, it } from "vitest";
import { outputFilename, uniqueOutputName, zipFilename } from "@/lib/names";
import { getPair } from "@/lib/registry";

describe("output names", () => {
  it("replaces the extension and keeps the stem", () => {
    expect(outputFilename("Holiday Photo.JPEG", ".webp")).toBe("Holiday Photo.webp");
    expect(outputFilename("noext", ".png")).toBe("noext.png");
  });

  it("names ZIP archives from the registry pair", () => {
    expect(zipFilename(getPair("jpeg-to-webp"))).toBe("file-conversion-jpeg-to-webp.zip");
  });

  it("disambiguates duplicate output names", () => {
    const taken = new Set<string>();
    expect(uniqueOutputName("photo.webp", taken)).toBe("photo.webp");
    expect(uniqueOutputName("photo.webp", taken)).toBe("photo-2.webp");
    expect(uniqueOutputName("photo.webp", taken)).toBe("photo-3.webp");
  });
});
