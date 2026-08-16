import type { Metadata } from "next";
import localFont from "next/font/local";
import { Phase0Boot } from "@/components/Phase0Boot";
import { SiteFooter } from "@/components/SiteFooter";
import { PRODUCT_NAME, SITE_URL } from "@/lib/env";
import "./globals.css";

const clashDisplay = localFont({
  src: [
    { path: "./fonts/clash-display-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/clash-display-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-clash",
  display: "swap",
});

const inter = localFont({
  src: [
    { path: "./fonts/inter-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/inter-latin-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: PRODUCT_NAME,
    template: `%s · ${PRODUCT_NAME}`,
  },
  description: "Convert still JPEG, PNG, and WebP images in this browser. Files are not uploaded.",
  icons: {
    icon: "/icon.png",
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: PRODUCT_NAME,
    title: PRODUCT_NAME,
    description: "Convert still JPEG, PNG, and WebP images in this browser. Files are not uploaded.",
    url: SITE_URL,
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "FileFlip" }],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${clashDisplay.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col font-sans antialiased">
        <Phase0Boot />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
