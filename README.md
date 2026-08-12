# FileFlip — Conversion Tool

A browser-first file converter, beginning with reliable image conversions and scalable SEO routes.

**Planned URL:** <https://convert.alexjungean.com>
**Local WSL path:** `~/projects/tool-conversion`
**GitHub:** `git@github.com:AlexandruJungean/tool-conversion.git`
**Status:** planning/documentation scaffold; application code is not started

> Convert images without giving up your files.

## Approved foundation

- Next.js App Router + TypeScript + Tailwind CSS
- Supabase for database/auth when the approved scope requires persistence
- Cloudflare R2 for private object storage when the approved scope requires blobs
- Netlify for previews and production deployment
- Dark visual system aligned with [alexjungean.com](https://alexjungean.com)
- Anonymous primary workflow; accounts/premium features are later phases

## MVP

- Convert JPEG, PNG, and WebP in-browser; add AVIF only when codec tests pass.
- Select input files after choosing, or automatically detecting, a supported source format.
- Choose target format and compatible quality/dimension settings.
- Process up to 10 files with independent progress and errors.
- Preview compatible outputs and download individual files or a ZIP.
- Generate real, useful pages for implemented conversion pairs from one typed registry.
- Keep the anonymous image-conversion path free of server uploads.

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
