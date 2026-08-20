import { LegalDocument } from "@/components/LegalDocument";
import { legalMetadata } from "@/legal/metadata";
import { noticeDocument } from "@/legal/notice";

export const metadata = legalMetadata(noticeDocument);

export default function LegalNoticePage() {
  return <LegalDocument document={noticeDocument} />;
}
