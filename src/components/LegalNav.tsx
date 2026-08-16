import Link from "next/link";

export function LegalNav() {
  return (
    <p className="text-sm text-text-secondary">
      <Link href="/" className="text-brand-light underline underline-offset-2">
        FileFlip
      </Link>
      {" · "}
      <Link href="/privacy" className="text-brand-light underline underline-offset-2">
        Privacy
      </Link>
      {" · "}
      <Link href="/terms" className="text-brand-light underline underline-offset-2">
        Terms
      </Link>
    </p>
  );
}
