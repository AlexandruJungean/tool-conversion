import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConverterApp } from "@/features/converter/ConverterApp";
import { PRODUCT_NAME } from "@/lib/env";
import { pairCopy } from "@/lib/pair-copy";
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
    description: pairCopy(pair.id).metaDescription,
    alternates: { canonical: `/convert/${pair.id}` },
    robots: { index: true, follow: true },
    openGraph: {
      title: `Convert ${pair.label}`,
      description: pairCopy(pair.id).metaDescription,
      url: `/convert/${pair.id}`,
      images: [{ url: "/og.png", width: 1200, height: 630, alt: PRODUCT_NAME }],
    },
  };
}

export default async function ConvertPairPage({ params }: { params: Promise<RouteParams> }) {
  const { pair: slug } = await params;
  if (!isPublishedPairId(slug)) {
    notFound();
  }
  return <ConverterApp mode="pair" pair={getPair(slug)} />;
}
