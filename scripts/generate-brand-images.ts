import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const portfolio = "/mnt/c/Alex/Freelance/Website personal/alexandru-jungean-website/images";
const root = path.resolve(process.cwd(), "public");

const copies = [
  ["webclip.png", "apple-touch-icon.png"],
  ["favicon.png", "favicon.png"],
  ["favicon.png", "favicon.ico"],
  ["Logo.webp", "logo.webp"],
  ["Logo-p-500.webp", "logo-500.webp"],
] as const;

mkdirSync(root, { recursive: true });

for (const [from, to] of copies) {
  const source = path.join(portfolio, from);
  if (!existsSync(source)) {
    throw new Error(`Missing portfolio brand file: ${source}`);
  }
  copyFileSync(source, path.join(root, to));
}

console.log("Copied apple-touch-icon.png, favicon.png, favicon.ico, logo.webp, and logo-500.webp from the portfolio.");
console.log("Left public/og.png untouched.");
