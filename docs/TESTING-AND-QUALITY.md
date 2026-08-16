# Testing and quality

## Required scripts

```json
{
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "build": "next build"
  }
}
```

Install current stable tools through npm; the snippet defines command names, not versions.

## Test pyramid

- Unit: pair-registry invariants, MIME/extension/signature validation, container
  and animation detection, limit checks, calculations, naming, and cleanup state.
- Component: source/target selection, JPEG background control, actionable
  per-file errors, keyboard flow, result state, and footer contract.
- Integration: bundled worker/codec decode/encode, orientation normalization,
  metadata stripping, alpha preserve/flatten behavior, ZIP, cancellation, and object URLs.
- E2E: all six pairs, mixed failures, generated route/404 behavior, offline
  operation, network interception, accessibility, mobile, and resource boundaries.

## Synthetic fixture contract

Fixtures must be small, deterministic, redistributable, generated/synthetic, and
stored locally. Never use customer, personal, remotely fetched, or secret-bearing files.

Required fixture families:

- Valid still JPEG (`image/jpeg`, `.jpg`/`.jpeg`, `FF D8 FF`), PNG
  (`image/png`, `.png`, the eight-byte PNG signature), and WebP (`image/webp`,
  `.webp`, `RIFF....WEBP`) inputs, with expected outputs for all six pairs.
- EXIF orientations 1–8, including mirrored cases, plus known pixel/color markers
  that prove visual orientation is retained while EXIF/XMP/IPTC/GPS/comments/
  thumbnails are absent from output.
- Transparent and semitransparent PNG/WebP edges. Expected PNG/WebP targets
  preserve alpha; expected JPEG targets composite against default `#FFFFFF` and
  at least one user-selected background.
- Empty MIME and missing extension positive cases; declared MIME/extension
  conflicts as negative cases.
- Malformed headers/chunks, inconsistent container lengths, and files truncated
  at representative decode stages.
- APNG `acTL`, animated WebP `ANIM`/`ANMF`, AVIF-brand, SVG/XML, identity pair,
  and unrelated pair cases, all with rejection/404 expectations.
- Output checks for target MIME, exact signature/extension, non-empty content,
  dimensions, and no silent encoder fallback.
- At-limit and over-limit byte, decoded-pixel, longest-edge, aggregate-batch,
  concurrency, timeout, and memory scenarios after Phase 0 establishes exact values.

Tests must compare visual results with explicit tolerances appropriate to lossy
JPEG/WebP; they must not claim byte-for-byte or lossless equivalence.

## Phase 0 measurement gate

Before Phase 1, measure per-file encoded bytes, decoded pixel area, longest edge,
aggregate batch bytes/pixels, safe concurrency, processing timeout, and peak
memory on the approved browser/device matrix. Record exact browser/OS versions,
fixture IDs, commands, results, failure thresholds, and the safety margin used
for each proposed ceiling. No fixed capacity claim or batch count is valid before approval.

Each pair also requires a runtime synthetic-fixture probe that proves source
full decode and requested target encode with matching output MIME/signature.
Failure must disable the pair without a server or alternate-format fallback.

## Product acceptance cases

- Converter UI, published routes, metadata, sitemap, and tests exactly match the
  six approved registry rows.
- Pixel dimensions and selected quality behave consistently for batch outputs.
- MIME/signature/extension, full decode, still-image, metadata/orientation,
  alpha/JPEG background, malformed/truncated input, capability, and measured
  resource rules pass.
- Source/derived bytes, filenames, file-linked dimensions, previews, and
  fingerprints remain local.
- Unsupported pair routes produce a 404 and are absent from the sitemap.
- The primary workflow is usable by keyboard and on a narrow viewport.

## Network and offline tests

1. Intercept from navigation onward and allow only expected same-origin document,
   script, style, font, worker, and codec GETs. Fail on every third-party request,
   analytics/telemetry call, remote codec, upload, beacon, WebSocket, or unexpected fetch.
2. During file selection through download, require zero requests. Inspect request
   URLs, headers, and bodies for synthetic fixture markers without printing payloads.
3. Load the route and all bundled same-origin codec assets, set the browser
   context offline, then run all six pairs, preview, retry, and download/ZIP paths.
4. Assert object URLs are revoked and workers/buffers are released after item
   replacement/removal, download cleanup, cancellation, reset, and route unmount.

## Cross-project release checks

- Chromium, Firefox, and WebKit coverage for browser-dependent features.
- Mobile viewport and keyboard-only workflow.
- Automated accessibility scan plus manual focus/order review.
- No unexpected console errors, hydration errors, or failed network calls.
- A clean local production build succeeds. Netlify preview remains a future gate
  and must consume the exact locally tested artifact without rebuilding.
- Security headers and indexing directives match route sensitivity.
- Footer link contract passes.

## First-page efficiency acceptance suite

- The drop/picker is usable above the fold at 360×800 and 1366×768.
- On each pair route, adding valid files starts the fixed conversion with zero
  extra clicks.
- On `/`, local detection applies the documented recommended target and starts
  conversion; the target remains keyboard-changeable.
- A source mismatch stays in the list with an actionable error and never
  expands the six-row registry.
- JPEG background is visible before/while JPEG conversion and a change
  invalidates/reprocesses output.
- Advanced controls are closed initially and use benchmark-approved defaults.
- Pasted URLs trigger no network fetch; clipboard files use normal validation.
- Unsupported pair routes remain real 404 responses.
