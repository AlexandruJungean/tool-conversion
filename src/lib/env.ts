function readPublic(name: "NEXT_PUBLIC_SITE_URL" | "NEXT_PUBLIC_PRODUCT_NAME", fallback: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    return fallback;
  }
  return value;
}

export const SITE_URL = readPublic("NEXT_PUBLIC_SITE_URL", "https://convert.alexjungean.com");
export const PRODUCT_NAME = readPublic("NEXT_PUBLIC_PRODUCT_NAME", "File Conversion");
export const SITE_TITLE = `${PRODUCT_NAME} - Tool - by Alexandru Jungean`;
export const AUTHOR_NAME = "Alexandru Jungean";
export const AUTHOR_URL = "https://alexjungean.com";
