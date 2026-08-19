import type { Metadata } from "next";
import { LegalNav } from "@/components/LegalNav";

export const metadata: Metadata = {
  title: "Terms",
  description: "Acceptable use and warranty limits for File Conversion.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <LegalNav />
      <h1 className="mt-4 font-display text-4xl font-semibold text-text">Terms</h1>
      <div className="mt-4 space-y-3 text-sm text-text-secondary">
        <p>
          File Conversion is a browser-local still-image converter for the six published
          pairs: JPEG → PNG, JPEG → WebP, PNG → JPEG, PNG → WebP, WebP → JPEG, and
          WebP → PNG.
        </p>
        <p>
          You may convert files you are allowed to use. Do not use the tool to
          process material you do not have the right to convert or share. There
          are no accounts, uploads, or server conversion jobs in this product.
        </p>
        <p>
          Output is produced by the browser encoder. It is not guaranteed to be
          lossless, smaller, or identical across browsers. Animated input, SVG,
          AVIF, identity conversions, and unregistered pairs are rejected.
        </p>
        <p>
          The software is provided as is, without warranty of any kind. File Conversion
          does not promise availability, fitness for a particular purpose, or
          protection of files on a compromised device.
        </p>
      </div>
    </main>
  );
}
