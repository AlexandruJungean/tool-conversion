import { LegalDocument } from "@/components/LegalDocument";
import { accessibilityDocument } from "@/legal/accessibility";
import { legalMetadata } from "@/legal/metadata";

export const metadata = legalMetadata(accessibilityDocument);

export default function AccessibilityPage() {
  return <LegalDocument document={accessibilityDocument} />;
}
