# SEO and content

**Domain:** `https://convert.alexjungean.com`

Treat the subdomain as its own search property: unique content, sitemap,
canonical URLs, and Search Console. Avoid duplicating portfolio case-study copy.

## Indexing

Index only implemented, tested registry pairs from
[`PRODUCT-SPEC.md`](PRODUCT-SPEC.md), plus the published legal documents listed
there. Each pair page needs unique explanatory copy, examples, limitations, and
FAQ—not template-spun filler. Use canonical URLs and include only those pairs
and legal routes in the sitemap. Identity pairs and every non-registry pair
return 404 and stay out of metadata and sitemap. AVIF and SVG remain unpublished.

## Required metadata

- Unique title `File Conversion - Tool - by Alexandru Jungean` and a description matching implemented behavior.
- Canonical URL on indexable pages.
- Open Graph image and metadata that contain no user data.
- `robots.ts`, `sitemap.ts`, and JSON-LD only where schema claims are accurate.
- `llms.txt` may summarize public functionality; it must never include private routes/data.

## Content standards

- No invented usage statistics, reviews, performance numbers, or competitor claims.
- No “secure”, “private”, “encrypted”, “unlimited”, or “zero knowledge” claim without
  a precise definition and test evidence.
- Tool pages solve the query first; supporting copy follows the functional UI.
- Tool/content routes load only bundled same-origin assets and no analytics,
  telemetry, third-party script, remote codec, or upload client.
- Cross-link to `alexjungean.com` through the required footer and, when useful, a
  clearly labeled suite/about link.

## Hierarchy

`/` is the working converter: the visible name lives in the header, and
there is no homepage FAQ or marketing block. Every indexable pair route
displays the drop/picker in the first viewport; pair-specific explanations
and FAQ follow that surface. A pair is indexable only when its registry
row, browser capability, automatic quick path, metadata, tests, and
sitemap entry all ship together.
