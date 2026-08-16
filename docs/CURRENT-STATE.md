# Current state

**Date:** 2026-08-16
**Stage:** Phase 0 local scaffold in progress; browser matrix blocked
**Next action:** install Playwright OS libraries, rerun `npm run test:e2e`, then approve or reject the measured ceilings before any Phase 1 work

| Item | Status |
|---|---|
| GitHub repo | private `AlexandruJungean/tool-conversion` |
| Local WSL path | `~/projects/tool-conversion` |
| `origin` | `git@github.com:AlexandruJungean/tool-conversion.git` |
| Next.js app | scaffolded; `/` is a Phase 0 harness only |
| Typed conversion registry | implemented; exactly six directed pairs |
| Browser capability matrix | tests written; browsers did not launch |
| Resource ceilings | unmeasured; not invented |
| Privacy/offline evidence | tests written; not run |
| Automated tests | Vitest passing; Playwright blocked on OS libraries |
| Supabase project/schema | not provisioned |
| Cloudflare R2 | not provisioned |
| Netlify site | not linked |
| Production domain | planned `https://convert.alexjungean.com` |

No workflow, CI, deploy, remote resource, commit, or push was performed.

## Local toolchain (recorded, not invented)

| Tool | Version |
|---|---|
| Node | 24.19.0 |
| npm | 11.17.0 |
| Next.js | 16.3.1 |
| React / React DOM | 19.2.8 |
| TypeScript | 6.0.3 |
| Tailwind CSS | 4.3.3 |
| ESLint | 9.39.5 |
| Vitest | 4.1.10 |
| Playwright | 1.62.1 |
| jpeg-js (fixture encoder only) | 0.4.4 |

`package-lock.json` is lockfileVersion 3. A clean `npm ci` in a throwaway directory installed 459 packages, audited 460, and reported 0 vulnerabilities. npm 11 warned that `unrs-resolver@1.12.2` has a postinstall script not covered by `allowScripts`; future CI `npm ci --ignore-scripts` matches that locked install and does not authorize a commit.

Local Node is 24. The future CI/CD runbook still says Node 22. That documentation mismatch is unresolved and was not silently rewritten.

## Commands and results

| Command | Result |
|---|---|
| `npm ci` (throwaway copy of the lockfile) | pass |
| `npm run lint` | pass |
| `npm run typecheck` | pass |
| `npm test` | pass — 6 files, 20 tests |
| `npm run build` | pass — Next.js 16.3.1 Turbopack production build; static routes `/` and `/_not-found` |
| `npx playwright install chromium firefox webkit` | pass — browser binaries downloaded |
| `npm run test:e2e` | fail — 40 tests, browsers did not launch |
| `npx playwright install-deps` | fail — `sudo` password required |

Exact Playwright launch error:

```text
chrome-headless-shell: error while loading shared libraries: libnspr4.so: cannot open shared object file: No such file or directory
```

Host: Ubuntu 24.04.4 LTS on WSL2 (`6.18.33.2-microsoft-standard-WSL2`). No system Chromium/Firefox packages are installed. Phase 0 did not provision packages with `sudo` and did not invent browser results.

To unblock the matrix on this machine, a maintainer needs to run `sudo npx playwright install-deps`, then `npm run build && npm run test:e2e` against the existing production artifact.

## Registry and harness

The typed registry in `src/lib/registry.ts` contains only:

- `JPEG → PNG`
- `JPEG → WebP`
- `PNG → JPEG`
- `PNG → WebP`
- `WebP → JPEG`
- `WebP → PNG`

Canonical MIME/signature/extension rules match `docs/PRODUCT-SPEC.md`. Identity, AVIF, SVG, animation, MIME/extension conflicts, truncated/malformed containers, and unregistered pairs are rejected in unit tests. Synthetic fixtures are generated in `tests/fixtures/images.ts` (redistributable, no customer data).

`/` is a local Phase 0 harness with the required footer, self-hosted Clash Display + Inter, and a `window.__FILEFLIP_PHASE0__` API for probes, conversion, object-URL cleanup, and measurements. Pair SEO routes, `/privacy`, `/terms`, sitemap generation, ZIP download, and the full Phase 1 converter UI were not implemented.

Encoder quality `0.8` exists only as an unapproved harness placeholder in `src/lib/defaults.ts`. `PROPOSED_CEILINGS` remains unbounded.

## Unresolved Phase 0 gates

1. Chromium, Firefox, WebKit, and mobile-Chromium capability probes have no pass/fail evidence.
2. Per-file bytes, decoded pixels, longest edge, batch totals, concurrency, timeout, and peak memory have no measured values, so no conservative ceilings are proposed.
3. Same-origin load, zero processing requests, and offline all-pairs proofs are written but unrun.
4. Orientation/alpha/JPEG-background browser fixtures are written but unrun.
5. Footer e2e and axe scans are written but unrun (the footer unit test passed).
6. Phase 1 remains blocked until the gates above pass and the user explicitly approves that phase.

## Interaction contract status

Detection-first homepage behavior, pair-route behavior, recommended targets, and progressive controls remain documented in `docs/UX-AND-INTERACTION.md`. Numeric quality/concurrency/resource defaults remain gated on browser measurements. No Phase 1 interface exists.
