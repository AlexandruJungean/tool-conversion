# Current state

**Date:** 2026-08-16
**Stage:** Phase 3 local exact-artifact path is ready; Netlify site, DNS, CI, and production remain unprovisioned
**Next action:** create a Netlify site (Git builds off), upload the tested `out/` as a draft, then authorize DNS

| Item | Status |
|---|---|
| GitHub repo | private `AlexandruJungean/tool-conversion` |
| Local WSL path | `~/projects/tool-conversion` |
| `origin` | `git@github.com:AlexandruJungean/tool-conversion.git` |
| Next.js app | Static export of homepage, six pair routes, `/privacy`, `/terms` |
| Typed conversion registry | exactly six directed pairs |
| Published pair routes | all six registry rows |
| Browser capability matrix | pass on Chromium 151, Firefox 153, mobile Chromium 151 |
| Resource ceilings | pixel/edge/concurrency/timeout proposed from evidence |
| Privacy/offline evidence | pass on the measured browsers |
| Automated tests | Vitest 30; Playwright 75 passed on Chromium/Firefox/mobile |
| HTTP smoke | pass against local `out/` (no script execution, no file upload) |
| WebKit | not measured; OS libraries still missing |
| Supabase / R2 / Netlify site | not provisioned |
| Production domain | planned `https://convert.alexjungean.com`; DNS unchanged |

No workflow, CI, Netlify link, deploy, DNS change, commit, or push was performed.

## Local toolchain

| Tool | Version |
|---|---|
| Node | 24.19.0 |
| npm | 11.17.0 |
| Next.js | 16.3.1 |
| React / React DOM | 19.2.8 |
| TypeScript | 6.0.3 |
| Playwright | 1.62.1 |
| Chromium (Playwright) | 151.0.7922.34 |
| Firefox (Playwright) | 153.0 |

Playwright Chromium/Firefox launch on this WSL host uses libraries extracted into `.playwright-sysroot` (`libnspr4`, `libnss3`, `libasound2t64`). WebKit still needs GTK/GStreamer packages and was not run.

## Commands and results

| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | pass — 11 files, 30 tests |
| `npm run build` | pass — static `out/` for `/`, `/privacy`, `/terms`, six pair routes, sitemap, robots |
| `BASE_URL=http://127.0.0.1:3011 npm run smoke` | pass |
| `E2E_PORT=3010 CI=1 npm run test:e2e` | 75 passed on Chromium, Firefox, and mobile Chromium |

`npm start` now serves the `out/` artifact. It does not run `next start`.

## Exact-artifact mechanism (documented, not rehearsed remotely)

From current Netlify docs (2026-08-16):

- Preview: `netlify deploy --dir=out --no-build` (official `--no-build` flag)
- Promote / rollback: `POST /api/v1/sites/{site_id}/deploys/{deploy_id}/restore`
- `netlify.toml` has no build command and `ignore = "exit 0"` so Git builds are skipped
- Custom domain CNAME target is the site-specific `*.netlify.app` hostname shown after the domain is added; it was not guessed and DNS was not changed

CSP is same-origin plus `blob:`/`data:` for previews and workers. `script-src` and `style-src` include `'unsafe-inline'` because the exported homepage HTML contains two inline scripts. No analytics hosts are allowed. Indexable HTML is not `no-store`.

## Unresolved gates

1. Netlify account/site, draft upload, and restore rehearsal
2. `convert.alexjungean.com` DNS/TLS after a smoked draft
3. Search Console for the production host
4. WebKit capability and privacy proofs
5. Photographic per-file byte and peak-memory ceilings
6. Node 24 local vs Netlify `NODE_VERSION=22` (static artifact; no server runtime)
7. GitHub workflows still blocked until protected `main` and a remote restore rehearsal exist
