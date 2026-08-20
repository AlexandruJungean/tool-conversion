import { LegalDocument } from "@/components/LegalDocument";
import { legalMetadata } from "@/legal/metadata";
import { termsDocument } from "@/legal/terms";

export const metadata = legalMetadata(termsDocument);

export default function TermsPage() {
  return <LegalDocument document={termsDocument} />;
}
