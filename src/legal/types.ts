export type LegalBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "note"; text: string };

export type LegalSection = {
  id: string;
  title: string;
  blocks: LegalBlock[];
  subsections?: LegalSection[];
};

export type LegalDocumentSpec = {
  slug: string;
  title: string;
  heading: string;
  description: string;
  summary: string;
  sections: LegalSection[];
};
