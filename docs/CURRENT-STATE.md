# Current state

**Date:** 2026-08-16
**Stage:** Phase 1 vertical slice implemented; Phase 0 browser evidence recorded for Chromium and Firefox
**Next action:** review the JPEG → WebP slice; Phase 2 (remaining pair routes and hardening) needs separate approval

| Item | Status |
|---|---|
| GitHub repo | private `AlexandruJungean/tool-conversion` |
| Local WSL path | `~/projects/tool-conversion` |
| `origin` | `git@github.com:AlexandruJungean/tool-conversion.git` |
| Next.js app | Phase 1 converter on `/` plus published `/convert/jpeg-to-webp` |
| Typed conversion registry | exactly six directed pairs |
| Published pair routes | `jpeg-to-webp` only |
| Browser capability matrix | pass on Chromium 151, Firefox 153, mobile Chromium 151 |
| Resource ceilings | pixel/edge/concurrency/timeout proposed from evidence |
| Privacy/offline evidence | pass on the measured browsers |
| Automated tests | Vitest 25; Playwright 39/42 then a11y contrast fix pending re-run |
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
| `npm run lint` | pass after Phase 1 edits |
| `npm run typecheck` | pass |
| `npm test` | pass — 8 files, 25 tests |
| `npm run build` | pass — `/`, `/privacy`, `/convert/jpeg-to-webp`, sitemap, robots |
| `CI=1 npm run test:e2e` | 39 passed, 3 failed (brand-link contrast 4.36 < 4.5) |

The three failures were `text-brand` (`#678b9e`) on `#222222` at 14px. Small brand text/links now use `--color-brand-light` (`#8aacbb`). Re-run a11y after rebuild.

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

## Phase 1 slice

- `/` is the tool: detect first valid source, recommend the documented target, convert immediately
- `/convert/jpeg-to-webp` is the only published pair route
- Other `/convert/[pair]` slugs are real 404s and are absent from `sitemap.xml`
- `/privacy` discloses browser-local processing without encryption/zero-knowledge claims
- Queue, retry, reset, object-URL cleanup, individual download, and client ZIP are implemented
- JPEG background is visible only when JPEG is the target
- Advanced settings start collapsed

## Unresolved gates

1. WebKit capability and privacy proofs
2. Photographic per-file byte and peak-memory ceilings
3. Remaining five pair SEO routes (Phase 2)
4. `/terms`
5. Contrast re-check after the brand-light text change
6. Node 24 local vs future CI-CD Node 22 documentation mismatch
