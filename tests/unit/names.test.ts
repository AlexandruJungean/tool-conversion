import { describe, expect, it } from "vitest";
import { outputFilename, zipFilename } from "@/lib/names";
import { getPair } from "@/lib/registry";

describe("output names", () => {
  it("replaces the extension and keeps the stem", () => {
    expect(outputFilename("Holiday Photo.JPEG", ".webp")).toBe("Holiday Photo.webp");
    expect(outputFilename("noext", ".png")).toBe("noext.png");
  });

  it("names ZIP archives from the registry pair", () => {
    expect(zipFilename(getPair("jpeg-to-webp"))).toBe("fileflip-jpeg-to-webp.zip");
  });
});
