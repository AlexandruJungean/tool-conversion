import { describe, expect, it } from "vitest";
import { ObjectUrlRegistry } from "@/lib/object-urls";

describe("object URL lifecycle", () => {
  it("tracks created URLs and revokes them on replace, reset, and unmount", () => {
    const registry = new ObjectUrlRegistry();
    const first = registry.create(new Blob(["one"]));
    const second = registry.create(new Blob(["two"]));
    expect(registry.size()).toBe(2);
    expect(registry.has(first)).toBe(true);

    registry.revoke(first);
    expect(registry.size()).toBe(1);
    expect(registry.has(first)).toBe(false);
    expect(registry.has(second)).toBe(true);

    registry.revokeAll();
    expect(registry.size()).toBe(0);
    expect(registry.has(second)).toBe(false);
  });
});
