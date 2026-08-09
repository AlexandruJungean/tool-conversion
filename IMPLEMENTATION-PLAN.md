# FileFlip — implementation plan

**Repository:** `tool-conversion`
**Production domain:** `https://convert.alexjungean.com`
**Status:** approved plan; implementation not started
**Last updated:** 2026-08-09

## 1. Product decision

A browser-first file converter, beginning with reliable image conversions and scalable SEO routes.

Public tagline:

> Convert images without giving up your files.

The product is independently implemented. Similar products may establish the
category, but their code, brand, copy, and interface are not implementation sources.

## 2. MVP scope

- Convert JPEG, PNG, and WebP in-browser; add AVIF only when codec tests pass.
- Select input files after choosing, or automatically detecting, a supported source format.
- Choose target format and compatible quality/dimension settings.
- Process up to 10 files with independent progress and errors.
- Preview compatible outputs and download individual files or a ZIP.
- Generate real, useful pages for implemented conversion pairs from one typed registry.
- Keep the anonymous image-conversion path free of server uploads.

## 3. Explicit non-goals

- PDF/DOCX, audio, video, HEIC, TIFF, ICO, and arbitrary SVG conversion in the first release.
- Pretending Canvas output is lossless or that every browser supports every codec.
- Accounts, payments, API access, or asynchronous server conversion jobs.

## 4. Routes

- `/` — converter with source and target selectors
- `/convert/[pair]` — implemented conversion pages generated from a typed registry
- `/privacy` — client-side processing disclosure
- `/terms` — acceptable use and warranty limitations

## 5. Technical boundaries

- **Application:** Next.js App Router, React, TypeScript, Tailwind CSS.
- **Database/Auth:** Not required in the image-only MVP. Use it later for auth, quotas, jobs, and API keys.
- **Object storage:** Not required in the image-only MVP. Later server jobs must upload directly to private R2 using short-lived signed URLs.
- **Hosting:** Hosts Next.js. Heavy FFmpeg/office conversion must not be assumed to fit Netlify Functions.
- **Dependencies:** use package managers to install current stable releases; never invent versions.
- **Secrets:** server-only keys must never use a `NEXT_PUBLIC_` prefix.
- **Supabase:** enable RLS for every exposed table and never expose the secret/service key.

## 6. Delivery phases

### Phase 0 — foundation

1. Scaffold Next.js with strict TypeScript, Tailwind, ESLint, tests, and Netlify config.
2. Implement portfolio-aligned tokens, shared layout, responsive footer, metadata, sitemap, and robots rules.
3. Create typed domain models and adapters before the feature UI.
4. Add `.env.example`; validate required variables at the server boundary.
5. Record exact installed versions and commands in `docs/CURRENT-STATE.md`.

### Phase 1 — vertical MVP

1. Implement one complete happy path from input to result.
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
2. Configure `https://convert.alexjungean.com`, DNS, environment variables, and monitoring.
3. Run the release checklist and a real production smoke test.

## 7. Security/privacy requirements

- Validate decoded content and output type; extensions alone are untrusted.
- Do not inject user-provided SVG/HTML into the DOM. SVG support requires sanitization and a separate threat review.
- Revoke object URLs and bound concurrent decoding to avoid memory exhaustion.
- No filenames, file contents, previews, or derived content in analytics.
- Unsupported pairs must return a clear UI state and a real 404 for nonexistent SEO routes.

## 8. Definition of done

- Every published pair is driven by the same typed registry used by the converter.
- Pixel dimensions and selected quality behave consistently for batch outputs.
- Source bytes remain local in the anonymous MVP.
- Unsupported pair routes produce a 404 and are absent from the sitemap.
- The primary workflow is usable by keyboard and on a narrow viewport.

Additional release requirements:

- `npm run lint`, `npm run typecheck`, tests, and production build all pass.
- WCAG 2.2 AA basics: keyboard workflow, visible focus, labels, contrast, and reduced motion.
- Every public page includes the exact footer attribution from `docs/FOOTER-REQUIREMENT.md`.
- No secrets, generated output, user files, or local environment values are committed.
