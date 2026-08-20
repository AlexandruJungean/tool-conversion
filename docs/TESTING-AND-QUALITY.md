# Testing and quality

## Required scripts

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run test:a11y
npm run build
npm run smoke
```

Install current stable tools through npm. `typecheck` covers the app and `scripts/`.

## Test pyramid

- Unit: pair-registry invariants, MIME/extension/signature validation, container
  and animation detection, limit checks, calculations, naming, and cleanup state.
- Component: source/target selection, JPEG background control, actionable
  per-file errors, keyboard flow, result state, and footer contract.
- Integration: bundled worker/codec decode/encode, orientation normalization,
  metadata stripping, alpha preserve/flatten behavior, ZIP, cancellation, and object URLs.
- E2E: all six pairs, mixed failures, generated route/404 behavior, offline
  operation, network interception, accessibility, mobile, and resource boundaries.

Product acceptance criteria are in [`PRODUCT-SPEC.md`](PRODUCT-SPEC.md).
First-page cases are in [`UX-AND-INTERACTION.md`](UX-AND-INTERACTION.md).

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
- APNG `acTL`, animated WebP (`ANIM`/`ANMF`), AVIF-brand, SVG/XML, identity pair,
  and unrelated pair cases, all with rejection/404 expectations.
- Output checks for target MIME, exact signature/extension, non-empty content,
  dimensions, and no silent encoder fallback.
- At-limit and over-limit byte, decoded-pixel, longest-edge, aggregate-batch,
  concurrency, timeout, and memory scenarios against the documented ceilings.

Tests must compare visual results with explicit tolerances appropriate to lossy
JPEG/WebP; they must not claim byte-for-byte or lossless equivalence.

## Resource and capability measurement

Ceilings for per-file encoded bytes, decoded pixel area, longest edge, aggregate
batch bytes/pixels, concurrency, processing timeout, and peak memory come from
browser/device measurement, not invention. Record exact browser/OS versions,
fixture IDs, commands, results, failure thresholds, and the safety margin used
for each ceiling. No new capacity claim is valid before that evidence.

Each pair also requires a runtime synthetic-fixture probe that proves source
full decode and requested target encode with matching output MIME/signature.
Failure must disable the pair without a server or alternate-format fallback.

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

- Chromium and Firefox on every change; WebKit when the host has its system libraries (`E2E_WEBKIT=1`).
- Mobile viewport and keyboard-only workflow.
- Automated accessibility scan plus manual focus/order review.
- No unexpected console errors, hydration errors, or failed network calls.
- A clean local production build succeeds. Preview and production must consume
  that exact locally tested artifact without rebuilding.
- Security headers and indexing directives match route sensitivity.
- Footer link contract passes.
- Pasted URLs trigger no network fetch; clipboard files use normal validation.
