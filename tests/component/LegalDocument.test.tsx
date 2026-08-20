import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { LegalDocument } from "@/components/LegalDocument";
import { LEGAL_DOCUMENTS } from "@/legal/catalog";

describe("LegalDocument", () => {
  afterEach(() => {
    cleanup();
  });

  it.each(LEGAL_DOCUMENTS)("renders $heading with contents and operator email", (document) => {
    render(<LegalDocument document={document} />);
    expect(screen.getByRole("heading", { level: 1, name: document.heading })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Contents" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: document.sections[0]!.title })).toHaveAttribute(
      "href",
      `#${document.sections[0]!.id}`,
    );
    expect(screen.getAllByRole("link", { name: "alex.jungean@gmail.com" }).length).toBeGreaterThan(0);
  });
});
