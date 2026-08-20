import { LegalDocument } from "@/components/LegalDocument";
import { disclaimerDocument } from "@/legal/disclaimer";
import { legalMetadata } from "@/legal/metadata";

export const metadata = legalMetadata(disclaimerDocument);

export default function DisclaimerPage() {
  return <LegalDocument document={disclaimerDocument} />;
}
