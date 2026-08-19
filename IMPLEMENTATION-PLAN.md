# File Conversion — implementation plan

**Repository:** `tool-conversion`
**Production domain:** `https://convert.alexjungean.com`
**Status:** Phase 3 product is implemented and live; this file remains the
approved scope contract, not a “not started” checklist.
**Last updated:** 2026-08-16

## 1. Product decision

The planned product will be a browser-first image converter with reliable,
registry-governed routes.

Public tagline:

> Convert images without giving up your files.

The product will be independently implemented. Similar products may establish the
category, but their code, brand, copy, and interface are not implementation sources.

## 2. MVP scope

- Implement exactly `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`,
  `PNG → WebP`, `WebP → JPEG`, and `WebP → PNG`.
- Select input files after choosing, or locally detecting, a supported source format.
- Choose only a registry-approved target and compatible quality/dimension settings.
- Process batches within measured Phase 0 ceilings with independent progress/errors.
- Preview compatible outputs and download individual files or a client-created ZIP.
- Generate pair pages, UI choices, sitemap entries, metadata, and tests from the
  same typed registry.
- Apply orientation before stripping metadata. Preserve alpha for PNG/WebP
  outputs. For JPEG output, flatten transparency onto default white (`#FFFFFF`)
  or a user-selected background chosen before conversion.
- Keep all source/derived bytes and file-linked data inside the browser.

## 3. Explicit non-goals

- Same-format conversions and every pair outside the six-row registry.
- SVG and AVIF. AVIF remains unpublished unless a separately approved future
  browser compatibility matrix establishes a new release.
- Animated input; it must be rejected rather than converted from its first frame.
- PDF/DOCX, audio, video, HEIC, TIFF, ICO, and arbitrary-format conversion.
- Pretending Canvas output is lossless or that every browser supports every codec.
- Accounts, payments, API access, asynchronous server jobs, uploads, remote
  codecs, analytics, or telemetry on tool routes.

## 4. Routes

- `/` — converter with source and target selectors
- `/convert/[pair]` — implemented conversion pages generated from a typed registry
- `/privacy` — client-side processing disclosure
- `/terms` — acceptable use and warranty limitations

## 5. Technical boundaries

- **Application:** Next.js App Router, React, TypeScript, Tailwind CSS.
- **Tool-route boundary:** `/` and `/convert/[pair]` will be 100% local after
  same-origin application assets/codecs load. They will use no third-party
  scripts, analytics, telemetry, remote codecs, uploads, database, storage, or
  processing endpoints.
- **Database/Auth/Object storage:** Not part of this MVP or its environment
  contract. Any future use requires separate product/security approval and must
  not silently change browser-local tool routes.
- **Hosting:** Will host Next.js and bundled same-origin assets/codecs only.
- **Dependencies:** use package managers to install current stable releases; never invent versions.
- **Secrets:** The anonymous MVP requires no application secret. Any future
  secret requires separate scope and must never enter a public bundle or tool route.

## 6. Delivery phases

### Phase 0 — foundation

Phase 0 is the only phase currently authorized:

1. Scaffold Next.js with strict TypeScript, Tailwind, ESLint, local tests, and
   the existing non-runnable Netlify planning scaffold.
2. Create one typed registry containing only the six approved directed pairs,
   plus canonical MIME/signature/extension and unsupported-pair rules.
3. Add redistributable synthetic fixtures and local capability probes for decode,
   encode, output MIME/signature, orientation, metadata removal, alpha preserve/
   JPEG flattening, animation rejection, and malformed/truncated input.
4. Measure per-file bytes, decoded pixel area, longest edge, batch totals,
   concurrency, processing timeout, and peak memory across the approved browser
   and device matrix. Record exact evidence and choose conservative ceilings;
   do not invent limits before measurement.
5. Prove with network interception that initial tool loading requests only
   same-origin assets and processing emits no requests. After route and codec
   assets load, prove all six pairs work with networking disabled.
6. Record versions, measurements, browser results, commands, and unresolved
   failures in `docs/CURRENT-STATE.md`, then stop for user review.

Phase 0 must not publish pair routes or autonomously proceed to the full MVP.
Phase 1 requires all Phase 0 gates to pass and separate user authorization.

### Phase 1 — vertical MVP

1. After approval, implement one complete registry pair from input to result.
2. Add validation, errors, cancellation/retry where relevant, and loading states.
3. Add unit/integration tests around the trust boundary.
4. Verify privacy claims using browser network inspection.

### Phase 2 — hardening

1. Complete the approved MVP scope.
2. Run accessibility, responsive, security, and failure-path tests.
3. Deploy a Netlify preview and verify headers/metadata.
4. Update docs with evidence; do not mark unimplemented features complete.

### Phase 3 — production release

1. Provision/attach production services only with explicit user authorization.
2. Configure `https://convert.alexjungean.com`, DNS, approved public
   environment values, and external availability checks that load no script and
   receive no file-linked data.
3. Run the release checklist and a real production smoke test.

## 7. Security/privacy requirements

- Accept only files whose declared MIME/extension, byte signature, full decode,
  still-image state, and measured resource ceilings satisfy the product contract.
- Reject SVG without decoding or DOM injection. Reject AVIF, animation, identity
  conversions, and all unregistered pairs; no fallback route is allowed.
- Apply orientation before re-encoding and copy no metadata. Preserve alpha for
  PNG/WebP output; flatten JPEG output onto the preselected background.
- Verify output MIME/signature/extension and treat silent encoder fallback as failure.
- Revoke object URLs after replacement/removal/download cleanup, batch reset,
  and unmount; bound workers/concurrency and release retained buffers.
- Bundle assets/codecs same-origin. Tool routes must make no analytics, telemetry,
  remote-codec, upload, logging, or other processing requests.
- Unsupported pairs must return a clear UI state and a real 404 for nonexistent SEO routes.

## 8. Definition of done

- Every published pair is driven by the same typed registry used by the converter.
- The registry contains exactly the six approved directed pairs and no identity,
  AVIF, SVG, or other entries.
- Pixel dimensions and selected quality behave consistently for batch outputs.
- Orientation/metadata and alpha/JPEG-background rules pass synthetic fixtures.
- Source/derived bytes, filenames, file-linked dimensions, previews, and
  fingerprints remain local; every pair passes offline after same-origin assets load.
- MIME/signature/extension, malformed/truncated, animation, capability, cleanup,
  and measured-resource gates pass.
- Unsupported pair routes produce a 404 and are absent from the sitemap.
- The primary workflow is usable by keyboard and on a narrow viewport.

Additional release requirements:

- `npm run lint`, `npm run typecheck`, tests, and production build all pass.
- WCAG 2.2 AA basics: keyboard workflow, visible focus, labels, contrast, and reduced motion.
- Every public page includes the exact footer attribution from `docs/FOOTER-REQUIREMENT.md`.
- No secrets, generated output, user files, or local environment values are committed.

## 9. First-page interaction contract

- `/` and every published `/convert/[pair]` route place the drop/picker
  above supporting content.
- A pair route has a fixed registry pair; adding valid files starts conversion
  immediately. `/` detects the first valid source locally, preselects its
  documented recommended target, and also starts immediately.
- Homepage defaults are `JPEG → WebP`, `PNG → WebP`, and `WebP → PNG`.
  The target selector is compact and always changeable; changing it
  invalidates and regenerates outputs.
- One batch uses one detected source type. Files with a different source type
  remain visible with an actionable per-file mismatch error.
- When JPEG is the target, the white (`#FFFFFF`) background control is
  visible beside the target selector because it changes output semantics.
- Quality and optional dimensions are in collapsed **Advanced settings**.
  Their numeric defaults come from Phase 0 measurement, not assumptions.
- Clipboard image files use the local validation path. Text/URL paste never
  triggers a remote fetch.

See `docs/UX-AND-INTERACTION.md` for the normative states and behavior.
