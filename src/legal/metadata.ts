import type { Metadata } from "next";
import type { LegalDocumentSpec } from "@/legal/types";

export function legalMetadata(document: LegalDocumentSpec): Metadata {
  return {
    title: document.title,
    description: document.description,
    robots: { index: true, follow: true },
    alternates: { canonical: `/${document.slug}` },
  };
}
