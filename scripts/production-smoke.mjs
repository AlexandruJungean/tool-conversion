/**
 * HTTP-only availability checks. Loads no script and sends no file-linked data.
 */
const BASE = (process.env.BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "");

const INDEXABLE = [
  "/",
  "/privacy",
  "/terms",
  "/convert/jpeg-to-png",
  "/convert/jpeg-to-webp",
  "/convert/png-to-jpeg",
  "/convert/png-to-webp",
  "/convert/webp-to-jpeg",
  "/convert/webp-to-png",
];

const REQUIRED_HEADERS = [
  "x-content-type-options",
  "referrer-policy",
  "x-frame-options",
  "permissions-policy",
  "content-security-policy",
];

async function get(pathname) {
  const response = await fetch(`${BASE}${pathname}`, {
    redirect: "manual",
    headers: { Accept: "text/html,application/xml,text/plain,*/*" },
  });
  const body = await response.text();
  return { response, body };
}

function fail(message) {
  console.error(`SMOKE FAIL: ${message}`);
  process.exitCode = 1;
}

const pairs = [
  "/convert/jpeg-to-png",
  "/convert/jpeg-to-webp",
  "/convert/png-to-jpeg",
  "/convert/png-to-webp",
  "/convert/webp-to-jpeg",
  "/convert/webp-to-png",
];

for (const path of INDEXABLE) {
  const { response, body } = await get(path);
  if (response.status !== 200) {
    fail(`${path} returned ${response.status}`);
    continue;
  }
  for (const header of REQUIRED_HEADERS) {
    if (!response.headers.get(header)) {
      fail(`${path} missing ${header}`);
    }
  }
  if (!body.includes("Developed by") || !body.includes("Alexandru Jungean")) {
    fail(`${path} missing footer text`);
  }
  if (!body.includes("https://alexjungean.com")) {
    fail(`${path} missing footer URL`);
  }
}

const missing = await get("/convert/jpeg-to-jpeg");
if (missing.response.status !== 404) {
  fail(`/convert/jpeg-to-jpeg returned ${missing.response.status}, expected 404`);
}

const avif = await get("/convert/jpeg-to-avif");
if (avif.response.status !== 404) {
  fail(`/convert/jpeg-to-avif returned ${avif.response.status}, expected 404`);
}

const sitemap = await get("/sitemap.xml");
if (sitemap.response.status !== 200) {
  fail(`/sitemap.xml returned ${sitemap.response.status}`);
} else {
  for (const path of pairs) {
    if (!sitemap.body.includes(path)) {
      fail(`sitemap missing ${path}`);
    }
  }
  if (sitemap.body.includes("/convert/jpeg-to-jpeg")) {
    fail("sitemap includes identity pair");
  }
}

const robots = await get("/robots.txt");
if (robots.response.status !== 200 || !robots.body.includes("sitemap.xml")) {
  fail("robots.txt missing or incomplete");
}

for (const asset of ["/favicon.png", "/logo.webp", "/og.png", "/apple-touch-icon.png", "/llms.txt"]) {
  const { response } = await get(asset);
  if (response.status !== 200) {
    fail(`${asset} returned ${response.status}`);
  }
}

if (process.exitCode) {
  process.exit(process.exitCode);
}
console.log(`SMOKE PASS against ${BASE}`);
