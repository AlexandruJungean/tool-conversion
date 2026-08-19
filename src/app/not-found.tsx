import { LegalNav } from "@/components/LegalNav";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-3 px-4 py-16">
      <LegalNav />
      <h1 className="mt-4 font-display text-4xl font-semibold text-text">Page not found</h1>
      <p className="text-sm text-text-secondary">
        That conversion pair is not published. File Conversion only offers the six approved
        still-image pairs, and only implemented routes are available.
      </p>
    </main>
  );
}
