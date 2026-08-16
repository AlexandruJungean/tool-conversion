import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConverterApp } from "@/features/converter/ConverterApp";
import { getPair, isPublishedPairId, publishedPairs } from "@/lib/registry";

type RouteParams = { pair: string };

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedPairs().map((item) => ({ pair: item.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<RouteParams>;
}): Promise<Metadata> {
  const { pair: slug } = await params;
  if (!isPublishedPairId(slug)) {
    return { title: "Not found", robots: { index: false, follow: false } };
  }
  const pair = getPair(slug);
  return {
    title: `Convert ${pair.label}`,
    description: `Convert still ${pair.source.toUpperCase()} images to ${pair.target.toUpperCase()} in this browser. Files are not uploaded.`,
    alternates: { canonical: `/convert/${pair.id}` },
  };
}

export default async function ConvertPairPage({ params }: { params: Promise<RouteParams> }) {
  const { pair: slug } = await params;
  if (!isPublishedPairId(slug)) {
    notFound();
  }
  return <ConverterApp mode="pair" pair={getPair(slug)} />;
}
