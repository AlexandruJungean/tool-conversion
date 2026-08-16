import { describe, expect, it } from "vitest";
import { collectClipboardFiles } from "@/lib/clipboard";

describe("clipboard files", () => {
  it("returns an empty list when there is no clipboard data", () => {
    expect(collectClipboardFiles(null)).toEqual([]);
  });

  it("reads FileList and file items without duplicating the same file", () => {
    const file = new File([new Uint8Array([1, 2, 3])], "shot.png", { type: "image/png" });
    const data = {
      files: [file],
      items: [
        { kind: "file", getAsFile: () => file },
        { kind: "string", getAsFile: () => null },
      ],
    } as unknown as DataTransfer;
    expect(collectClipboardFiles(data)).toEqual([file]);
  });
});
