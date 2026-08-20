import Link from "next/link";
import { FOOTER_LEGAL_NAV } from "@/lib/legal";

export function SiteFooter() {
  return (
    <footer data-testid="site-footer" className="border-t border-white/5 bg-background-deep px-4 py-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3">
        <nav aria-label="Legal" className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-text-muted">
          {FOOTER_LEGAL_NAV.map((item) => (
            <Link key={item.slug} href={`/${item.slug}`} className="transition-colors hover:text-text">
              {item.label}
            </Link>
          ))}
        </nav>
        <p data-testid="site-footer-attribution" className="text-xs text-text-muted">
          Developed by{" "}
          <a
            href="https://alexjungean.com"
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-text"
          >
            Alexandru Jungean
          </a>
        </p>
      </div>
    </footer>
  );
}
