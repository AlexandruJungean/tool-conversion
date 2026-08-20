import Link from "next/link";
import { PRODUCT_NAME } from "@/lib/env";
import { LEGAL_NAV } from "@/lib/legal";

export function LegalNav() {
  return (
    <nav aria-label="Legal documents" className="space-y-2">
      <p className="text-sm text-text-secondary">
        <Link href="/" className="text-brand-light underline underline-offset-2">
          {PRODUCT_NAME}
        </Link>
      </p>
      <ul className="flex flex-wrap gap-x-3 gap-y-1 text-sm text-text-secondary">
        {LEGAL_NAV.map((item) => (
          <li key={item.slug}>
            <Link href={`/${item.slug}`} className="text-brand-light underline underline-offset-2">
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
