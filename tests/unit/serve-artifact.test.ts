import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { headersFor, parseNetlifyHeaders, resolveArtifactPath } from "@/lib/artifact-files";

describe("artifact server mapping", () => {
  it("maps clean URLs to html files and rejects path escape", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "fileflip-artifact-"));
    writeFileSync(path.join(dir, "index.html"), "home");
    writeFileSync(path.join(dir, "privacy.html"), "privacy");
    writeFileSync(path.join(dir, "404.html"), "missing");

    expect(resolveArtifactPath("/", dir)).toBe(path.join(dir, "index.html"));
    expect(resolveArtifactPath("/privacy", dir)).toBe(path.join(dir, "privacy.html"));
    expect(resolveArtifactPath("/convert/jpeg-to-jpeg", dir)).toBeNull();
    expect(resolveArtifactPath("/../package.json", dir)).toBeNull();
  });

  it("applies Netlify-style header rules", () => {
    const rules = parseNetlifyHeaders(`
/*
  X-Frame-Options: DENY
/_next/static/*
  Cache-Control: public, max-age=31536000, immutable
`);
    expect(headersFor("/privacy", rules)["X-Frame-Options"]).toBe("DENY");
    expect(headersFor("/_next/static/chunk.js", rules)["Cache-Control"]).toContain("immutable");
  });
});
