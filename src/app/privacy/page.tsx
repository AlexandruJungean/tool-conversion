import { LegalDocument } from "@/components/LegalDocument";
import { legalMetadata } from "@/legal/metadata";
import { privacyDocument } from "@/legal/privacy";

export const metadata = legalMetadata(privacyDocument);

export default function PrivacyPage() {
  return <LegalDocument document={privacyDocument} />;
}
