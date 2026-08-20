import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SiteFooter } from "@/components/SiteFooter";

describe("SiteFooter", () => {
  it("renders the exact attribution contract", () => {
    render(<SiteFooter />);
    const footer = screen.getByRole("contentinfo");
    expect(footer).toHaveTextContent("Developed by Alexandru Jungean");
    expect(screen.getByTestId("site-footer-attribution")).toHaveTextContent(
      "Developed by Alexandru Jungean",
    );
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute("href", "/privacy");
    expect(screen.getByRole("link", { name: "Legal notice" })).toHaveAttribute("href", "/legal");

    const link = screen.getByRole("link", { name: "Alexandru Jungean" });
    expect(link).toHaveAttribute("href", "https://alexjungean.com");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
