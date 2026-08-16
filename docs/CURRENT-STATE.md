# Current state

**Date:** 2026-08-14
**Stage:** documentation scaffold; no application code
**Next action:** run the Phase 0-only `START-PROMPT.md`; do not start the full MVP

| Item | Status |
|---|---|
| GitHub repo | private `AlexandruJungean/tool-conversion` |
| Local WSL path | `~/projects/tool-conversion` |
| `origin` | `git@github.com:AlexandruJungean/tool-conversion.git` |
| Next.js app | not started |
| Typed conversion registry | specified in docs; not implemented |
| Browser capability matrix | not measured |
| Resource ceilings | not measured or approved |
| Privacy/offline evidence | not run |
| Automated tests | not started |
| Supabase project/schema | not provisioned |
| Cloudflare R2 | not provisioned |
| Netlify site | not linked |
| Production domain | planned `https://convert.alexjungean.com` |

Documentation completion does not mean the MVP is implemented.

## Approved source of truth

- The future registry will contain exactly `JPEG → PNG`, `JPEG → WebP`,
  `PNG → JPEG`, `PNG → WebP`, `WebP → JPEG`, and `WebP → PNG`.
- Identity pairs, AVIF, SVG, animation, and every other pair are disabled. AVIF
  remains unpublished unless a separately approved future compatibility matrix
  establishes a new release.
- Tool routes will be 100% local and will load only bundled same-origin
  assets/codecs. No analytics, telemetry, third-party script, upload, filename,
  file-linked dimension, fingerprint, source byte, or derived byte may leave
  the browser.
- Orientation will be applied before metadata is stripped. PNG/WebP outputs will
  preserve alpha; JPEG outputs will flatten transparency onto default white
  (`#FFFFFF`) or a background selected before conversion.

Only Phase 0 scaffold/registry work is authorized. Phase 1 remains blocked until
synthetic fixtures, browser capability results, measured resource ceilings,
object-URL lifecycle tests, network interception, offline processing, and a clean
local build are recorded and separately approved. No workflow, CI, deploy,
remote resource, commit, or push is authorized by the current prompt.

## Interaction contract status

Detection-first homepage behavior, pair-route behavior, recommended targets,
and progressive controls are documented in `docs/UX-AND-INTERACTION.md`.
Numeric quality/concurrency/resource defaults remain gated on Phase 0
measurements. No Phase 1 interface currently exists.
