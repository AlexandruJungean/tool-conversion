import Link from "next/link";
import { PRODUCT_NAME } from "@/lib/env";

export function LegalNav() {
  return (
    <p className="text-sm text-text-secondary">
      <Link href="/" className="text-brand-light underline underline-offset-2">
        {PRODUCT_NAME}
      </Link>
      {" · "}
      <Link href="/privacy" className="text-brand-light underline underline-offset-2">
        Privacy
      </Link>
      {" · "}
      <Link href="/terms" className="text-brand-light underline underline-offset-2">
        Terms
      </Link>
    </p>
  );
}
