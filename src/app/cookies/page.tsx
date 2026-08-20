import { LegalDocument } from "@/components/LegalDocument";
import { cookiesDocument } from "@/legal/cookies";
import { legalMetadata } from "@/legal/metadata";

export const metadata = legalMetadata(cookiesDocument);

export default function CookiesPage() {
  return <LegalDocument document={cookiesDocument} />;
}
