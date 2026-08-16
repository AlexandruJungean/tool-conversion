# Current state

**Date:** 2026-08-16
**Stage:** Phase 2 MVP implemented locally; Netlify preview and production remain unauthorized
**Next action:** review the six published pair routes; Phase 3 / Netlify / DNS need separate approval

| Item | Status |
|---|---|
| GitHub repo | private `AlexandruJungean/tool-conversion` |
| Local WSL path | `~/projects/tool-conversion` |
| `origin` | `git@github.com:AlexandruJungean/tool-conversion.git` |
| Next.js app | Homepage converter plus all six registry pair routes, `/privacy`, `/terms` |
| Typed conversion registry | exactly six directed pairs |
| Published pair routes | all six registry rows |
| Browser capability matrix | pass on Chromium 151, Firefox 153, mobile Chromium 151 |
| Resource ceilings | pixel/edge/concurrency/timeout proposed from evidence |
| Privacy/offline evidence | pass on the measured browsers |
| Automated tests | Vitest 26; Playwright 72 passed on Chromium/Firefox/mobile |
| WebKit | not measured; OS libraries still missing |
| Supabase / R2 / Netlify | not provisioned |
| Production domain | planned `https://convert.alexjungean.com` |

No workflow, CI, deploy, remote resource, commit, or push was performed.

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

Playwright Chromium/Firefox launch on this WSL host uses libraries extracted into `.playwright-sysroot` (`libnspr4`, `libnss3`, `libasound2t64`). WebKit still needs GTK/GStreamer packages and was not run. `sudo npx playwright install-deps` was not used.

## Commands and results

| Command | Result |
|---|---|
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | pass — 9 files, 26 tests |
| `npm run build` | pass — `/`, `/privacy`, `/terms`, six `/convert/[pair]` routes, sitemap, robots |
| `E2E_PORT=3010 CI=1 npm run test:e2e` | 72 passed on Chromium, Firefox, and mobile Chromium |

Axe passes on `/`, `/privacy`, `/terms`, `/convert/jpeg-to-webp`, and `/convert/png-to-jpeg`.

## Capability matrix

All six registry pairs decoded and encoded with matching output MIME/signature:

| Browser | OS / UA | Result |
|---|---|---|
| Chromium 151 | Playwright headless, 1280×720 | all six pairs ok |
| Firefox 153 | Playwright headless, 1280×720 | all six pairs ok |
| Chromium 151 mobile | Pixel 5 viewport 393×727 | all six pairs ok |
| WebKit | not launched | unresolved |

Orientation/metadata, PNG/WebP alpha, JPEG flatten onto `#FFFFFF` and `#00FF00`, animation/AVIF/SVG/truncated rejection, same-origin load, zero processing requests, and offline all-pairs also passed on those three projects.

## Proposed ceilings

Largest successful synthetic decode was 2048×2048 (4,194,304 pixels). Slowest measured encode was 521 ms (Firefox, 2048). Concurrency 4 succeeded on 512px JPEGs. Canvas source files were ≤ 88,730 bytes; that is not a photographic byte ceiling. Peak JS heap was not a usable signal (Chromium reported a flat 10 MB).

| Limit | Proposed value | Basis |
|---|---:|---|
| maxLongestEdge | 2048 | max successful edge |
| maxDecodedPixels | 4,194,304 | 2048×2048 success |
| maxBatchPixels | 4,194,304 | one measured full-size image |
| maxConcurrency | 2 | 4 succeeded; conservative half |
| processingTimeoutMs | 8,000 | ~15× max 521 ms |
| maxFileBytes | unbounded | byte exhaustion not measured |
| maxBatchBytes | unbounded | same |
| maxPeakMemoryBytes | unbounded | heap samples unusable |

Encoder default quality **0.8** for JPEG and WebP: 0.7–0.85 had similar times; Firefox JPEG size jumped at 0.92.

## Phase 2 slice

- `/` remains the tool: detect first valid source, recommend the documented target, convert immediately
- All six registry pair routes are published, each with unique supporting copy, metadata, and a sitemap entry
- `/terms` states acceptable use and warranty limits without encryption or unlimited-size claims
- Identity and non-registry slugs (`/convert/jpeg-to-jpeg`, `/convert/jpeg-to-avif`) are real 404s and stay out of the sitemap
- JPEG background stays visible on JPEG-target routes and a change reprocesses output
- Pair routes focus Add images and keep it above the fold at 360×800 and 1366×768
- Worker boot waits for a ready handshake so conversion does not fetch after load

## Unresolved gates

1. WebKit capability and privacy proofs
2. Photographic per-file byte and peak-memory ceilings
3. Netlify preview and exact-artifact promotion (not authorized)
4. Node 24 local vs future CI-CD Node 22 documentation mismatch
