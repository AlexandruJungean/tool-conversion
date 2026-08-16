import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/env";
import { publishedPairs } from "@/lib/registry";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now },
    { url: `${SITE_URL}/privacy`, lastModified: now },
    { url: `${SITE_URL}/terms`, lastModified: now },
    ...publishedPairs().map((pair) => ({
      url: `${SITE_URL}/convert/${pair.id}`,
      lastModified: now,
    })),
  ];
}
