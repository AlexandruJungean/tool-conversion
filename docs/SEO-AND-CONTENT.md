# SEO and content

## Domain

`https://convert.alexjungean.com`

A subdomain does not inherently damage `alexjungean.com`. Treat it as its own
search property: unique content, sitemap, canonical URLs, and Search Console setup.
Avoid duplicating portfolio case-study copy on the tool.

## Indexing plan

- Create pages only for implemented, tested rows from the exact registry:
  `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`, `PNG → WebP`,
  `WebP → JPEG`, and `WebP → PNG`.
- Each page needs unique explanatory copy, examples, limitations, and FAQ—not template-spun filler.
- Use canonical URLs and include only indexable implemented pairs in the sitemap.
- Identity pairs and every non-registry pair return 404 and remain absent from
  metadata and sitemap. AVIF and SVG remain unpublished.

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

## Tool-first content hierarchy

`/` and every indexable pair route display the working drop/picker in the
first viewport. Pair-specific explanations and FAQ follow the functional
surface. A pair is indexable only when its registry row, browser capability,
automatic quick path, metadata, tests, and sitemap entry all ship together.
