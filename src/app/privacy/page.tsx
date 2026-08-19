import type { Metadata } from "next";
import { LegalNav } from "@/components/LegalNav";

export const metadata: Metadata = {
  title: "Privacy",
  description: "How File Conversion processes images in the browser.",
  robots: { index: true, follow: true },
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">
      <LegalNav />
      <h1 className="mt-4 font-display text-4xl font-semibold text-text">Privacy</h1>
      <div className="mt-4 space-y-3 text-sm text-text-secondary">
        <p>
          File Conversion converts images in this browser. Source files, derived bytes, filenames,
          previews, and file-linked dimensions stay in local memory for the current page
          session.
        </p>
        <p>
          Tool routes do not upload files, do not send analytics or telemetry, and do not
          load third-party scripts or remote codecs. After the page and bundled same-origin
          assets load, conversion does not need the network.
        </p>
        <p>
          This page does not claim encryption, zero-knowledge processing, or protection
          against a compromised device, browser extension, or the person who receives a
          downloaded file.
        </p>
      </div>
    </main>
  );
}
