import Link from "next/link";
import type { ReactNode } from "react";

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g;

function isExternalHref(href: string): boolean {
  return href.startsWith("http://") || href.startsWith("https://");
}

function isSpecialHref(href: string): boolean {
  return href.startsWith("mailto:") || href.startsWith("tel:");
}

export function LegalRichText({ text }: { text: string }) {
  const parts = text.split(TOKEN);
  const nodes: ReactNode[] = [];

  for (const [index, part] of parts.entries()) {
    if (!part) {
      continue;
    }

    const bold = /^\*\*(.+)\*\*$/.exec(part);
    if (bold) {
      nodes.push(
        <strong key={index} className="font-semibold text-text">
          {bold[1]}
        </strong>,
      );
      continue;
    }

    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    const label = link?.[1];
    const href = link?.[2];
    if (label && href) {
      const className = "text-brand-light underline underline-offset-2";
      if (isExternalHref(href)) {
        nodes.push(
          <a key={index} href={href} target="_blank" rel="noopener noreferrer" className={className}>
            {label}
          </a>,
        );
        continue;
      }
      if (isSpecialHref(href)) {
        nodes.push(
          <a key={index} href={href} className={className}>
            {label}
          </a>,
        );
        continue;
      }
      nodes.push(
        <Link key={index} href={href} className={className}>
          {label}
        </Link>,
      );
      continue;
    }

    nodes.push(part);
  }

  return <>{nodes}</>;
}
