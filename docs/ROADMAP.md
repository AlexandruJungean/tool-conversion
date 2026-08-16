# Roadmap

## Now — Phase 0 foundation

- [x] Private GitHub repository `AlexandruJungean/tool-conversion`
- [x] WSL folder `~/projects/tool-conversion`
- [x] SSH `origin`
- [x] Product, architecture, security, branding, SEO, testing, and deployment plans
- [x] Dedicated `START-PROMPT.md`
- [x] Phase 0 Next.js application scaffold and typed registry
- [x] Local lint, typecheck, Vitest, lockfile, and production build
- [ ] Playwright browser/OS libraries on this WSL host
- [ ] Browser capability matrix, resource ceilings, and privacy/offline evidence

## Next — finish Phase 0 only

- [x] Scaffold local tooling without workflows, CI, deploys, or remote resources.
- [x] Implement exactly `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`,
      `PNG → WebP`, `WebP → JPEG`, and `WebP → PNG` in one typed registry.
- [x] Add synthetic fixtures for signatures, MIME/extensions, malformed/truncated
      inputs, orientation/metadata, alpha/JPEG flattening, animation, AVIF/SVG,
      unsupported pairs, and object URL cleanup.
- [ ] Record decode/encode capability results across the approved browser/device matrix.
- [ ] Measure and propose conservative per-file, pixel, edge, batch, concurrency,
      timeout, and memory ceilings.
- [ ] Prove same-origin-only loading, zero processing requests, and offline
      processing for all six pairs after bundled assets/codecs load.
- [ ] Re-run `npm run test:e2e` after OS libraries are installed, update evidence,
      and stop for explicit Phase 1 approval.

## Phase 1 — blocked pending approval

- [ ] Build registry-driven source/target choices and batch conversion.
- [ ] Preserve visual orientation and strip metadata by default.
- [ ] Preserve PNG/WebP alpha and flatten JPEG onto preselected default white or
      the user's chosen background.
- [ ] Generate only implemented registry pair routes, metadata, and sitemap entries.
- [ ] Enforce measured ceilings, runtime capability gates, and complete cleanup.

Phase 1 is not authorized until every Phase 0 gate passes and the user approves it.

## Release — future, gated

- [ ] Netlify preview validated
- [ ] Required automated checks pass
- [ ] Security/privacy claims verified
- [ ] Production services provisioned with approval
- [ ] `convert.alexjungean.com` DNS and TLS verified
- [ ] Search Console/sitemap configured for indexable routes

## Outside the approved roadmap

AVIF, SVG, animation, identity pairs, non-registry pairs, PDF/DOCX, audio/video,
HEIC, TIFF, ICO, accounts, payments, API access, server jobs, remote codecs,
uploads, analytics, and telemetry are prohibitions—not future checklist items.
They remain unavailable unless a separate product/security proposal, browser
evidence, and explicit approval establish a new release scope. In particular,
AVIF stays unpublished until a future compatibility matrix is separately approved.

## Interaction-efficiency gates

- [x] Document detection-first and pair-route quick paths.
- [x] Define registry-valid recommended homepage targets.
- [ ] Benchmark encoder defaults, concurrency, and resource ceilings.
- [ ] Prove above-fold access, zero-extra-click pair conversion, target
  switching, JPEG background behavior, mobile, and keyboard flow.
