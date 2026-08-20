import { LegalDocument } from "@/components/LegalDocument";
import { licensesDocument } from "@/legal/licenses";
import { legalMetadata } from "@/legal/metadata";

export const metadata = legalMetadata(licensesDocument);

export default function LicensesPage() {
  return <LegalDocument document={licensesDocument} />;
}
