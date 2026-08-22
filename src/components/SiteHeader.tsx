/* eslint-disable @next/next/no-img-element -- next/image optimization would fetch */
import Link from "next/link";
import { PRODUCT_NAME } from "@/lib/env";
import { OPERATOR } from "@/lib/legal";

export function SiteHeader() {
  return (
    <header className="border-b border-rule bg-background-deep">
      <div className="page-shell grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center py-5 md:py-6">
        <a
          href={OPERATOR.portfolio}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-self-start"
          title="Alexandru Jungean"
        >
          <img
            src="/logo.webp"
            srcSet="/logo-500.webp 500w, /logo.webp 3210w"
            sizes="(max-width: 767px) 128px, 160px"
            width={3210}
            height={600}
            alt="Alexandru Jungean"
            className="block h-auto w-32 max-w-full object-contain md:w-40"
          />
        </a>
        <Link
          href="/"
          className="justify-self-center px-2 text-center font-display text-xl font-medium leading-none sm:text-2xl md:text-3xl"
        >
          {PRODUCT_NAME}
        </Link>
        <a
          href={OPERATOR.toolsIndex}
          className="justify-self-end text-sm leading-none text-text-muted transition-colors hover:text-text"
        >
          Other tools
        </a>
      </div>
    </header>
  );
}
