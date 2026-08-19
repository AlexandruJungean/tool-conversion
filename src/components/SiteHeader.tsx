import Link from "next/link";
import { PRODUCT_NAME } from "@/lib/env";

/* eslint-disable @next/next/no-img-element -- next/image optimization would fetch */
export function SiteHeader() {
  return (
    <header className="border-b border-white/5 bg-background-deep">
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex shrink-0 items-center" title={PRODUCT_NAME}>
          <img
            src="/logo.webp"
            srcSet="/logo-500.webp 500w, /logo.webp 3210w"
            sizes="10.75rem"
            width={3210}
            height={600}
            alt={PRODUCT_NAME}
            className="h-8 w-auto object-contain object-left sm:h-9"
          />
        </Link>
        <nav aria-label="Primary" className="flex gap-4 text-sm text-text-secondary">
          <Link className="transition-colors hover:text-text" href="/privacy">
            Privacy
          </Link>
          <Link className="transition-colors hover:text-text" href="/terms">
            Terms
          </Link>
        </nav>
      </div>
    </header>
  );
}
