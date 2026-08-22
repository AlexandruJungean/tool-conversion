import { LegalNav } from "@/components/LegalNav";

export default function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="page-shell flex flex-1 flex-col gap-3 py-16">
      <LegalNav />
      <h1 className="mt-4 font-display text-4xl font-semibold text-text">Page not found</h1>
      <p className="max-w-3xl text-sm text-text-secondary">
        That conversion pair is not published. File Conversion only offers the six approved
        still-image pairs, and only implemented routes are available.
      </p>
    </main>
  );
}
