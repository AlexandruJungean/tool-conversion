# Product specification

## Product

**Working name:** FileFlip
**Category:** Conversion Tool
**Domain:** `https://convert.alexjungean.com`

The released product will be a browser-first image converter with reliable,
registry-governed routes.

## User promise

> Convert images without giving up your files.

Copy must describe only behavior that is implemented and tested. Never invent
traffic, user counts, testimonials, security certifications, file limits, or guarantees.

## Primary users

- A visitor who needs the core task immediately without creating an account.
- A small business owner or developer who values a clean, understandable workflow.
- A mobile visitor who must complete the task without a desktop-only control.

## Required MVP behavior

1. Accept batches only within the measured and approved Phase 0 ceilings.
2. Convert in-browser using exactly `JPEG → PNG`, `JPEG → WebP`,
   `PNG → JPEG`, `PNG → WebP`, `WebP → JPEG`, and `WebP → PNG`.
3. Select files after choosing, or locally detecting, a supported source; offer
   only registered non-identity targets.
4. Apply compatible quality/dimension settings while preserving aspect ratio by default.
5. Preview outputs and download individual results or a client-created ZIP.
6. Generate pair routes, UI choices, sitemap entries, metadata, and tests from
   the same registry.
7. Apply source orientation to pixels and strip metadata by default.
8. Preserve alpha in PNG/WebP output. Before any JPEG conversion, expose a
   background selector initialized to white (`#FFFFFF`); flatten transparency
   onto that selected opaque color.

## Normative format and pair registry

The pair registry has exactly six directed rows:

- `JPEG → PNG`
- `JPEG → WebP`
- `PNG → JPEG`
- `PNG → WebP`
- `WebP → JPEG`
- `WebP → PNG`

Identity conversions and every other pair are invalid and must not appear in UI,
routes, metadata, sitemap, or tests as supported behavior.

- **JPEG:** canonical MIME `image/jpeg`; accepted case-insensitive extensions
  `.jpg` and `.jpeg`; bytes must begin `FF D8 FF`; output extension `.jpg`.
- **PNG:** canonical MIME `image/png`; accepted extension `.png`; bytes must
  begin `89 50 4E 47 0D 0A 1A 0A`; output extension `.png`.
- **WebP:** canonical MIME `image/webp`; accepted extension `.webp`; bytes must
  have `RIFF` at offsets 0–3 and `WEBP` at offsets 8–11, with a structurally
  valid container length; output extension `.webp`.

The byte signature and successful full decode are authoritative. A declared
`File.type`, when present, must equal the canonical MIME. A filename extension,
when present, must be one of the matching accepted extensions. Any declared
conflict is rejected locally; a missing MIME or extension may be accepted only
when signature, full decode, still-image status, and resource gates all pass.
Output Blob MIME, signature, and target extension must be verified before
preview/download. A browser encoder fallback to another format is an error.

## Input, pixels, metadata, and alpha

- A container that fails structural validation or full decode, including a
  malformed or truncated file, is rejected per file. Partial decode, repair,
  first-frame fallback, and remote fallback are forbidden; other batch items may continue.
- APNG (`acTL`) and animated WebP (`ANIM`/`ANMF`) are rejected.
- AVIF (`image/avif`, `.avif`, or ISO-BMFF AVIF/AVIS brands), SVG
  (`image/svg+xml`, `.svg`, or SVG/XML content), and every unregistered format
  are rejected without decoding or DOM injection.
- AVIF remains unpublished until a separate product/security review, future
  target-browser compatibility matrix, and explicitly approved release replace
  this contract. Passing an ad hoc codec probe is not sufficient.
- EXIF orientation, including mirrored orientations, is applied to decoded
  pixels before resize/encode. Output dimensions describe the visually oriented image.
- No EXIF, XMP, IPTC, GPS, comments, thumbnails, or other source metadata is
  copied to output. Orientation is normalized into pixels, not retained as metadata.
- PNG/WebP outputs preserve transparency and edge alpha. JPEG output is opaque:
  transparent/semitransparent pixels are composited against the explicit
  preselected background, default `#FFFFFF`, before JPEG encoding.

## Out of scope

- Same-format conversion, animation, AVIF, SVG, and all non-registry pairs.
- PDF/DOCX, audio/video, HEIC, TIFF, ICO, and arbitrary-format conversion.
- Pretending Canvas output is lossless or that every browser supports every codec.
- Accounts, payments, API access, asynchronous server jobs, analytics,
  telemetry, remote codecs, third-party scripts, or uploads.
- Any request containing source/derived bytes, filenames, file-linked dimensions,
  previews, or fingerprints.

## UX principles

- The homepage is the tool; do not bury it below a generic marketing hero.
- One dominant action per state.
- Explain privacy at the point where users select sensitive data/files.
- Preserve unaffected batch items through recoverable errors; release source and
  derived references on removal, reset, cancellation, and unmount.
- Show exact, actionable errors instead of generic “Something went wrong.”
- Do not require login for the MVP primary workflow.

## Required routes

- `/` — converter with source and target selectors
- `/convert/[pair]` — implemented conversion pages generated from a typed registry
- `/privacy` — client-side processing disclosure
- `/terms` — acceptable use and warranty limitations

## Completion criteria

- The registry contains exactly the six approved pairs and drives converter
  choices, published routes, metadata, sitemap, and tests.
- Pixel dimensions and selected quality behave consistently for batch outputs.
- Orientation/metadata and alpha/JPEG-background behavior pass synthetic fixtures.
- Initial tool-route requests are same-origin static requests only. During
  processing, no request occurs and no source/derived byte, filename, file-linked
  dimension, preview, or fingerprint leaves the browser.
- After the route and bundled codecs load, all six pairs pass with network access disabled.
- Runtime probes verify source decode and target encode with matching output
  MIME/signature before a pair is enabled; failure produces a local message
  without server or alternate-format fallback.
- Exact resource ceilings for per-file bytes, decoded pixels, longest edge,
  batch totals, concurrency, timeout, and peak memory are measured in Phase 0,
  documented, enforced, and tested at both sides of each boundary.
- Object URLs are revoked after replacement/removal/download cleanup, reset,
  and unmount without breaking active previews/downloads; workers and retained
  buffers are released on reset/cancellation.
- Unsupported pair routes produce a 404 and are absent from the sitemap.
- The primary workflow is usable by keyboard and on a narrow viewport.

## First-page efficiency contract

Pair-page quick path: **drop/pick matching images → automatic conversion →
download**. Homepage quick path: **drop/pick same-source images → local
detection → recommended target → automatic conversion**.

The default homepage mapping is:

| Detected source | Default target |
|---|---|
| JPEG | WebP |
| PNG | WebP |
| WebP | PNG |

The compact target selector remains visible so the user can change it
without opening settings. JPEG background is also visible whenever JPEG is
the target. Quality and resize controls live in collapsed **Advanced
settings** and use only benchmark-approved values.

Remote URL imports are outside this browser-local MVP. Clipboard image files
are acceptable only when they pass the same signature/decode gates.
