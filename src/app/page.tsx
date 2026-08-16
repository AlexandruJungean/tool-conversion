import type { Metadata } from "next";
import { ConverterApp } from "@/features/converter/ConverterApp";

export const metadata: Metadata = {
  title: "Convert images without giving up your files",
  description:
    "Convert still JPEG, PNG, and WebP images in this browser. Files are not uploaded.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Convert images without giving up your files",
    description:
      "Convert still JPEG, PNG, and WebP images in this browser. Files are not uploaded.",
    url: "/",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "FileFlip" }],
  },
};

export default function HomePage() {
  return <ConverterApp mode="home" />;
}
