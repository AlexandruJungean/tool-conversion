# Architecture

## Runtime flow

```text
User files
-> MIME/extension + byte-signature + still-image validation
-> full local decode + orientation normalization
-> measured resource/capability gate
-> transform + bundled same-origin worker/codec encode
-> output MIME/signature verification
-> local Blob preview/download or client-created ZIP

Typed conversion registry
-> tool configuration
-> route metadata + copy
-> sitemap entries

Pairs: JPEG -> PNG, JPEG -> WebP, PNG -> JPEG, PNG -> WebP,
       WebP -> JPEG, WebP -> PNG only.
```

## Platform responsibilities

| Platform | Responsibility |
|---|---|
| Browser | Validation, decode, orientation, transform/encode, alpha handling, preview, ZIP, and cleanup |
| Next.js / Netlify | Static `out/` artifact (UI, SEO documents, fonts, workers). Netlify must upload that artifact without rebuilding. |
| Supabase / object storage / remote codecs | Prohibited from the anonymous MVP and tool routes |

## Repository target

```text
src/
  app/              # routes, metadata, server boundaries
  components/       # accessible reusable UI
  features/         # product-specific UI + domain orchestration
  lib/              # env, pair registry, security, browser utilities
  types/            # stable shared types only
tests/              # integration/e2e where separation is useful
public/
  fonts/            # licensed/self-hosted Clash Display + Inter assets
  codecs/           # bundled same-origin codec assets, if the measured design requires them
```

Adapt the structure to the actual scaffold; do not add empty abstraction layers.

## Engineering rules

- Tool routes contain no external API, analytics, telemetry, upload, remote
  codec, database, or storage adapter.
- Environment validation fails early with safe messages; the MVP environment
  contract contains only public site identity/configuration.
- User-provided content is untrusted at every boundary.
- Expensive browser work uses a bundled same-origin worker when the browser
  capability gate passes; unsupported capability produces a local error.
- One typed registry is the only source for six pair choices, routes, sitemap,
  metadata, MIME values, signatures, extensions, encoder choices, and tests.
- JPEG target conversion composites alpha onto the background selected before
  processing, initialized to white (`#FFFFFF`). PNG/WebP targets preserve alpha.
- Resource ceilings are not guessed. Phase 0 measures decoded pixels, longest
  edge, concurrency, and timeout on the approved browser/device matrix. Encoded
  file/batch bytes and estimated peak working set are derived from that pixel
  ceiling (uncompressed RGBA and a 3-buffer working set). Peak JS heap was not
  a reliable signal. Exact values are configured client-side and tested at both
  sides of each boundary.
- No shared service across the five tools until two implemented products prove the same stable need.

## Browser capability gate

For each registry row, a runtime probe must use a synthetic source fixture to
complete full decode and target encode, then verify non-empty output, canonical
target MIME, and byte signature. The pair remains disabled if any check fails;
there is no server or alternate-format fallback. The release itself is blocked
until the Phase 0 compatibility matrix passes all six pairs in every approved
target browser and records exact browser/OS versions.

AVIF has no registry entry or route. It stays unpublished unless a separately
approved future compatibility matrix and product/security review establish a
new release.

## Memory and object lifecycle

- Create object URLs only for local preview/download Blobs.
- Revoke replaced URLs immediately after their consumer releases them; revoke
  remaining URLs on item removal, completed-download cleanup, batch reset, and
  route unmount. Never revoke a URL while an active preview/download still needs it.
- On cancellation/reset/unmount, terminate workers, cancel queued work, drop
  ArrayBuffer/ImageBitmap/Blob references, and clear timers/listeners.
- Bound queue concurrency and decoded memory using the Phase 0 measurements.

## Network boundary

Initial route and codec loading may issue same-origin static GET requests only.
No third-party script/resource is allowed. After those bundled assets load,
selecting, inspecting, processing, previewing, retrying, and downloading files
must issue zero network requests and all six pairs must succeed while the
browser context is offline.

## Interaction performance boundary

The typed registry drives source detection, homepage default targets, visible
target choices, pair routes, metadata, sitemap, and tests. Tool routes perform
no blocking data fetch. Heavy same-origin codecs load lazily/at idle and work
executes in bounded workers selected by Phase 0 measurements.

A batch is source-homogeneous: the first valid file establishes the source.
Mismatched files receive per-file errors and are never silently converted
through an unregistered path. Target/background/quality/dimension changes
cancel stale work, invalidate affected outputs, and schedule one fresh job per
file without full-page navigation.
