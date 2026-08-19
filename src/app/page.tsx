import type { Metadata } from "next";
import { ConverterApp } from "@/features/converter/ConverterApp";
import { SITE_TITLE } from "@/lib/env";

export const metadata: Metadata = {
  description:
    "Convert still JPEG, PNG, and WebP images in this browser. Files are not uploaded.",
  alternates: { canonical: "/" },
  openGraph: {
    title: SITE_TITLE,
    description:
      "Convert still JPEG, PNG, and WebP images in this browser. Files are not uploaded.",
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: SITE_TITLE }],
  },
};

export default function HomePage() {
  return <ConverterApp mode="home" />;
}
