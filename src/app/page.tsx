import type { Metadata } from "next";
import { ConverterApp } from "@/features/converter/ConverterApp";

export const metadata: Metadata = {
  title: "Convert images without giving up your files",
  description:
    "Convert still JPEG, PNG, and WebP images in this browser. Files are not uploaded.",
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return <ConverterApp mode="home" />;
}
