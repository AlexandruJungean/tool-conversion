# Current state

**Date:** 2026-08-20
**Stage:** Phase 3 production is live on the convert subdomain
**Next action:** Redeploy the local `out/` artifact; then Search Console,
WebKit matrix, and GitHub workflows remain open

| Item | Status |
|---|---|
| GitHub repo | private `AlexandruJungean/tool-conversion` |
| Local WSL path | `~/projects/tool-conversion` |
| `origin` | `git@github.com:AlexandruJungean/tool-conversion.git` |
| Netlify site | `fileflip-convert` (`5ac74448-67e1-46b4-ac05-3b53aa1cdb8f`) |
| Production URL | `https://convert.alexjungean.com` |
| Default Netlify URL | `https://fileflip-convert.netlify.app` |
| Published deploy | `6a81cd2b2db1afeeaafa3d46` (exact local `out/`, no Netlify rebuild) |
| Git-triggered builds | not connected |
| Supabase / R2 | not provisioned |

No GitHub workflow, commit, or push was performed for the production cut.

## Production evidence

| Check | Result |
|---|---|
| Draft smoke | pass — `https://6a81cd2b2db1afeeaafa3d46--fileflip-convert.netlify.app` |
| Restore of that deploy ID | published 2026-08-16T14:49:00Z |
| `https://convert.alexjungean.com` smoke | pass |
| `https://fileflip-convert.netlify.app` smoke | pass |
| HTTP → HTTPS | 301 to `https://convert.alexjungean.com/` |
| TLS | existing `*.alexjungean.com` certificate, expires 2026-11-14 |
| Security headers | CSP, `nosniff`, `X-Frame-Options: DENY` present on production |

Smoke is HTTP-only: no script execution and no file upload.

## Exact-artifact path used

1. `npm run build` locally → `out/`
2. `netlify deploy --dir=out --no-build --site fileflip-convert` (draft)
3. `POST /api/v1/sites/{site_id}/deploys/{deploy_id}/restore`
4. Assign `convert.alexjungean.com` on the dedicated site (Netlify DNS already managed the apex)

## Done

- Phase 0–2 local MVP: six pairs, `/privacy`, `/terms`, Chromium/Firefox evidence
- Static `out/` artifact, security headers, HTTP-only smoke
- Dedicated Netlify site, exact-artifact draft, restore to production
- `https://convert.alexjungean.com` DNS/TLS
- Byte and estimated peak-memory ceilings derived from the 2048×2048 decode
- Detection-first homepage, pair-route quick path, keyboard reachability for
  Add images, target, Download, and Remove

## Open gates

1. Production still serves deploy `6a81cd2b2db1afeeaafa3d46` — rebuild and restore exact `out/`
2. Search Console for `convert.alexjungean.com` (external; sitemap is already at `/sitemap.xml`)
3. WebKit capability, privacy proofs, and a full manual keyboard review (`E2E_WEBKIT=1` is opt-in; WSL is missing WebKit system libraries)
4. Node 24 local vs documented Netlify Node 22 (static artifact; no server runtime)
5. GitHub workflows — not authorized; playbook is in [`DEPLOYMENT.md`](DEPLOYMENT.md)

AVIF, SVG, animation, identity pairs, non-registry pairs, PDF/DOCX, audio/video,
HEIC, TIFF, ICO, accounts, payments, API access, server jobs, remote codecs,
uploads, analytics, and telemetry are prohibitions, not future checklist items.

Byte and peak-memory gates are derived from the measured 2048×2048 pixel
ceiling: 16,777,216 encoded bytes and a 67,108,864-byte estimated working set.
They are not camera-JPEG samples. Peak JS heap remains an unreliable signal.
