import type { MetadataRoute } from "next";
import { LEGAL_DOCUMENTS } from "@/legal/catalog";
import { SITE_URL } from "@/lib/env";
import { publishedPairs } from "@/lib/registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now },
    ...LEGAL_DOCUMENTS.map((document) => ({
      url: `${SITE_URL}/${document.slug}`,
      lastModified: now,
    })),
    ...publishedPairs().map((pair) => ({
      url: `${SITE_URL}/convert/${pair.id}`,
      lastModified: now,
    })),
  ];
}
