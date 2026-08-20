import { LegalDocument } from "@/components/LegalDocument";
import { copyrightDocument } from "@/legal/copyright";
import { legalMetadata } from "@/legal/metadata";

export const metadata = legalMetadata(copyrightDocument);

export default function CopyrightPage() {
  return <LegalDocument document={copyrightDocument} />;
}
