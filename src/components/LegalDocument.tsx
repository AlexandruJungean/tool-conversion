import { LegalNav } from "@/components/LegalNav";
import { LegalRichText } from "@/components/LegalRichText";
import { LEGAL_EFFECTIVE_DATE, LEGAL_LAST_UPDATED, LEGAL_VERSION } from "@/lib/legal";
import type { LegalBlock, LegalDocumentSpec, LegalSection } from "@/legal/types";

function BlockList({ block }: { block: LegalBlock }) {
  if (block.type === "p") {
    return (
      <p>
        <LegalRichText text={block.text} />
      </p>
    );
  }
  if (block.type === "note") {
    return (
      <p className="border-l-2 border-brand/50 bg-white/[0.03] px-3 py-2 text-text-secondary">
        <LegalRichText text={block.text} />
      </p>
    );
  }
  const Tag = block.type === "ol" ? "ol" : "ul";
  const listClass = block.type === "ol" ? "list-decimal" : "list-disc";
  return (
    <Tag className={`${listClass} space-y-1 pl-5`}>
      {block.items.map((item) => (
        <li key={item}>
          <LegalRichText text={item} />
        </li>
      ))}
    </Tag>
  );
}

function SectionView({ section, depth }: { section: LegalSection; depth: 2 | 3 }) {
  const Heading = depth === 2 ? "h2" : "h3";
  const headingClass =
    depth === 2
      ? "font-display text-2xl font-semibold text-text"
      : "font-display text-lg font-semibold text-text";

  return (
    <section id={section.id} className="scroll-mt-8 space-y-3">
      <Heading className={headingClass}>{section.title}</Heading>
      {section.blocks.map((block, index) => (
        <BlockList key={`${section.id}-${index}`} block={block} />
      ))}
      {section.subsections?.map((child) => (
        <SectionView key={child.id} section={child} depth={3} />
      ))}
    </section>
  );
}

export function LegalDocument({ document }: { document: LegalDocumentSpec }) {
  return (
    <main id="main" tabIndex={-1} className="page-shell flex-1 py-8 md:py-10">
      <LegalNav />
      <article className="legal-doc mt-4 max-w-3xl space-y-8 text-sm leading-relaxed text-text-secondary">
        <header className="space-y-3">
          <h1 className="font-display text-4xl font-semibold text-text">{document.heading}</h1>
          <p className="text-xs text-text-muted">
            Effective {LEGAL_EFFECTIVE_DATE} · Last updated {LEGAL_LAST_UPDATED} · Version{" "}
            {LEGAL_VERSION}
          </p>
          <p>
            <LegalRichText text={document.summary} />
          </p>
        </header>

        <nav aria-labelledby={`${document.slug}-contents`} className="space-y-2">
          <h2 id={`${document.slug}-contents`} className="text-sm font-semibold text-text">
            Contents
          </h2>
          <ol className="list-decimal space-y-1 pl-5">
            {document.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="text-brand-light underline underline-offset-2">
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {document.sections.map((section) => (
          <SectionView key={section.id} section={section} depth={2} />
        ))}
      </article>
    </main>
  );
}
