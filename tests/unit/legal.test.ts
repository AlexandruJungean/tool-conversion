import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { assertLegalCatalog, LEGAL_DOCUMENTS } from "@/legal/catalog";
import { FOOTER_LEGAL_NAV, LEGAL_NAV } from "@/lib/legal";

function flattenText(document: (typeof LEGAL_DOCUMENTS)[number]): string {
  const chunks: string[] = [document.summary, document.description, document.heading];
  for (const section of document.sections) {
    chunks.push(section.title);
    for (const block of section.blocks) {
      if (block.type === "ul" || block.type === "ol") {
        chunks.push(...block.items);
      } else {
        chunks.push(block.text);
      }
    }
    for (const child of section.subsections ?? []) {
      chunks.push(child.title);
      for (const block of child.blocks) {
        if (block.type === "ul" || block.type === "ol") {
          chunks.push(...block.items);
        } else {
          chunks.push(block.text);
        }
      }
    }
  }
  return chunks.join("\n");
}

describe("legal catalog", () => {
  it("stays aligned with the nav order and unique section ids", () => {
    expect(() => assertLegalCatalog()).not.toThrow();
    expect(LEGAL_DOCUMENTS.map((document) => document.slug)).toEqual(LEGAL_NAV.map((item) => item.slug));
    expect(FOOTER_LEGAL_NAV.every((item) => LEGAL_NAV.some((nav) => nav.slug === item.slug))).toBe(
      true,
    );

    for (const document of LEGAL_DOCUMENTS) {
      const ids = document.sections.flatMap((section) => [
        section.id,
        ...(section.subsections ?? []).map((child) => child.id),
      ]);
      expect(new Set(ids).size, document.slug).toBe(ids.length);
      expect(document.sections.length).toBeGreaterThanOrEqual(6);
    }
  });

  it("does not invent certifications, telemetry, or file uploads", () => {
    for (const document of LEGAL_DOCUMENTS) {
      const text = flattenText(document);
      expect(text, document.slug).not.toMatch(/ISO 27001|SOC 2|zero-knowledge processing is/i);
      expect(text, document.slug).not.toMatch(/\bwe encrypt your files\b/i);
      expect(text, document.slug).not.toMatch(/\bunlimited\b/i);
      expect(text, document.slug).not.toMatch(/google analytics|hotjar|sentry|mixpanel|plausible/i);
    }
  });

  it("privacy and cookies state the local-file and no-cookie contracts", () => {
    const privacy = flattenText(LEGAL_DOCUMENTS.find((document) => document.slug === "privacy")!);
    const cookies = flattenText(LEGAL_DOCUMENTS.find((document) => document.slug === "cookies")!);
    const terms = flattenText(LEGAL_DOCUMENTS.find((document) => document.slug === "terms")!);

    expect(privacy).toMatch(/not uploaded/i);
    expect(privacy).toMatch(/browser memory/i);
    expect(privacy).toMatch(/does not claim encryption/i);
    expect(cookies).toMatch(/does \*\*not\*\* set first-party cookies/i);
    expect(terms).toMatch(/provided \*\*as is\*\*/i);
  });

  it("publishes the font licence texts", () => {
    const root = path.join(import.meta.dirname, "../..");
    const clash = readFileSync(path.join(root, "public/notices/clash-display-eula.txt"), "utf8");
    const inter = readFileSync(path.join(root, "public/notices/inter-ofl.txt"), "utf8");
    expect(clash).toMatch(/Fontshare EULA/i);
    expect(inter).toMatch(/SIL OPEN FONT LICENSE/i);
  });
});
