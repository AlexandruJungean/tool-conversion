import { LegalDocument } from "@/components/LegalDocument";
import { legalMetadata } from "@/legal/metadata";
import { securityDocument } from "@/legal/security";

export const metadata = legalMetadata(securityDocument);

export default function SecurityPage() {
  return <LegalDocument document={securityDocument} />;
}
