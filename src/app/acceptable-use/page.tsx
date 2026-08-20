import { LegalDocument } from "@/components/LegalDocument";
import { acceptableUseDocument } from "@/legal/acceptable-use";
import { legalMetadata } from "@/legal/metadata";

export const metadata = legalMetadata(acceptableUseDocument);

export default function AcceptableUsePage() {
  return <LegalDocument document={acceptableUseDocument} />;
}
