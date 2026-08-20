import { acceptableUseDocument } from "@/legal/acceptable-use";
import { accessibilityDocument } from "@/legal/accessibility";
import { cookiesDocument } from "@/legal/cookies";
import { copyrightDocument } from "@/legal/copyright";
import { disclaimerDocument } from "@/legal/disclaimer";
import { licensesDocument } from "@/legal/licenses";
import { noticeDocument } from "@/legal/notice";
import { privacyDocument } from "@/legal/privacy";
import { securityDocument } from "@/legal/security";
import { termsDocument } from "@/legal/terms";
import type { LegalDocumentSpec } from "@/legal/types";
import { LEGAL_NAV } from "@/lib/legal";

export const LEGAL_DOCUMENTS: readonly LegalDocumentSpec[] = [
  privacyDocument,
  termsDocument,
  cookiesDocument,
  noticeDocument,
  acceptableUseDocument,
  copyrightDocument,
  disclaimerDocument,
  accessibilityDocument,
  licensesDocument,
  securityDocument,
];

export function legalPath(slug: string): string {
  return `/${slug}`;
}

export function assertLegalCatalog(): void {
  const slugs = LEGAL_DOCUMENTS.map((document) => document.slug);
  if (new Set(slugs).size !== slugs.length) {
    throw new Error("Duplicate legal document slug");
  }
  const nav = LEGAL_NAV.map((item) => item.slug);
  if (slugs.join("\0") !== nav.join("\0")) {
    throw new Error("LEGAL_NAV and LEGAL_DOCUMENTS are out of sync");
  }
}
