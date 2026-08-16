# FileFlip — Conversion Tool

A planned browser-first image converter whose registry-driven routes will be
published only after their release gates pass.

**Planned URL:** <https://convert.alexjungean.com>
**Local WSL path:** `~/projects/tool-conversion`
**GitHub:** `git@github.com:AlexandruJungean/tool-conversion.git`
**Status:** Phase 1 vertical slice. `/` is the converter; the only published pair route is `/convert/jpeg-to-webp`. WebKit and the other pair routes are not done.

> Convert images without giving up your files.

## Planned foundation

- Next.js App Router + TypeScript + Tailwind CSS will provide the application scaffold.
- Netlify is the planned preview and production host after all release gates pass.
- Dark visual system aligned with [alexjungean.com](https://alexjungean.com)
- The anonymous tool workflow will require no database, authentication, object storage,
  upload endpoint, analytics, or telemetry.

## Approved MVP contract

- The conversion registry will contain exactly six directed pairs:
  `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`, `PNG → WebP`,
  `WebP → JPEG`, and `WebP → PNG`.
- Source and derived bytes, filenames, file-linked dimensions, previews, or
  fingerprints will never leave the browser.
- Tool routes will load no analytics, telemetry, third-party scripts, remote
  codecs, or upload clients. All application assets and codecs will be bundled
  and served from the same origin.
- Orientation will be applied to pixels before metadata is stripped by default.
  PNG/WebP outputs will preserve alpha; JPEG outputs will flatten transparency
  onto default white (`#FFFFFF`) or a user-selected background chosen before conversion.
- Animated input, SVG, AVIF, malformed/truncated files, identity conversions,
  and every pair outside the registry will be rejected locally.
- Implemented pair pages, UI choices, sitemap entries, metadata, and tests will
  derive from the same registry.

Exact file signatures, browser gates, cleanup rules, fixtures, and Phase 0
measurement requirements are normative in `docs/PRODUCT-SPEC.md`,
`docs/ARCHITECTURE.md`, and `docs/TESTING-AND-QUALITY.md`.

## Current authorization gate

Only Phase 0 scaffold, registry, synthetic-fixture, capability, privacy-proof,
and resource-measurement work is authorized by `START-PROMPT.md`. Phase 1 MVP
implementation must wait for recorded Phase 0 evidence and separate user approval.

## Read before implementation

1. [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md)
2. [START-PROMPT.md](START-PROMPT.md)
3. [docs/PRODUCT-SPEC.md](docs/PRODUCT-SPEC.md)
4. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
5. [docs/SECURITY-AND-PRIVACY.md](docs/SECURITY-AND-PRIVACY.md)
6. [docs/BRANDING-AND-DESIGN-SYSTEM.md](docs/BRANDING-AND-DESIGN-SYSTEM.md)
7. [docs/FOOTER-REQUIREMENT.md](docs/FOOTER-REQUIREMENT.md)
8. [docs/SEO-AND-CONTENT.md](docs/SEO-AND-CONTENT.md)
9. [docs/TESTING-AND-QUALITY.md](docs/TESTING-AND-QUALITY.md)
10. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
11. [docs/CI-CD-IMPLEMENTATION-GUIDE.md](docs/CI-CD-IMPLEMENTATION-GUIDE.md)
12. [docs/ROADMAP.md](docs/ROADMAP.md)
13. [docs/CURRENT-STATE.md](docs/CURRENT-STATE.md)

## Open in Cursor

```bash
cd ~/projects/tool-conversion
cursor .
```

Start a dedicated AI conversation by pasting the contents of `START-PROMPT.md`.

## Required footer attribution

Every public page must render:

> Developed by [Alexandru Jungean](https://alexjungean.com)

The exact implementation contract is in `docs/FOOTER-REQUIREMENT.md`.

## First-page efficiency contract

The homepage and every implemented pair page open directly on the file
drop/picker. Pair pages already know the target; the homepage detects the
source locally, preselects a registry-valid target, and converts immediately.
A compact target selector remains visible, while quality and dimensions stay
in collapsed **Advanced settings**.

Numeric encoder defaults and resource ceilings must be selected from Phase 0
browser evidence. See the normative
[`docs/UX-AND-INTERACTION.md`](docs/UX-AND-INTERACTION.md).
