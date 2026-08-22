import Link from "next/link";
import { FOOTER_LEGAL_NAV } from "@/lib/legal";

export function SiteFooter() {
  return (
    <footer data-testid="site-footer" className="border-t border-rule bg-background-deep">
      <div className="page-shell flex flex-col gap-3 py-6 sm:flex-row sm:items-center sm:justify-between">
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
        <nav aria-label="Legal" className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-text-muted">
          {FOOTER_LEGAL_NAV.map((item) => (
            <Link
              key={item.slug}
              href={`/${item.slug}`}
              className="transition-colors hover:text-text"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
