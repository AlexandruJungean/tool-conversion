# CI/CD Implementation Guide

## Status: do not activate yet

The Next.js app, lockfile, and local test scripts exist. Production is live via
exact-artifact upload. Do not create workflow files or connect Git-triggered
Netlify builds until the maintainer authorizes Stage B.

The anonymous image-conversion MVP will be browser-local. Future CI/CD must
prove that boundary and must not activate analytics, telemetry, third-party
scripts, Supabase, object storage, remote codecs, server conversion, or upload
credentials.

## 1. Purpose and activation trigger

The future pipeline will validate a Node 22, Next.js App Router, TypeScript
application; create Netlify deploy previews; and promote an approved release to
`https://convert.alexjungean.com`.

Activate it only after the implementation pull request contains:

- a Next.js/TypeScript source scaffold;
- `package.json` and a committed `package-lock.json`;
- the scripts required by
  [`TESTING-AND-QUALITY.md`](TESTING-AND-QUALITY.md), plus `test:a11y`;
- a single typed conversion-pair registry used by processing, routes, sitemap,
  metadata, and tests;
- Vitest and Playwright configuration with redistributable fixtures;
- complete synthetic registry, malformed/truncated, metadata/orientation,
  alpha/JPEG-background, animation-rejection, capability, resource-limit,
  object-URL, offline, E2E, accessibility, and browser-network privacy tests;
- a clean Node 22 Netlify/Next.js production build that passes locally;
- protected `main`, required approval controls, and a protected production
  environment; and
- a verified current Netlify API or UI mechanism that can promote the exact
  tested immutable deploy/artifact without rebuilding it.

## 2. Prerequisites

### Stable commands

`package.json` must expose:

```bash
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run test:a11y
npm run build
```

All automation installs with:

```bash
npm ci --ignore-scripts
```

Declare Node 22 consistently in project metadata, GitHub Actions, and Netlify.
If a dependency requires an install script, review and document a narrow
exception before changing the locked install command.

Synthetic tests cover exactly `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`,
`PNG → WebP`, `WebP → JPEG`, and `WebP → PNG`; canonical MIME/signatures/
extensions; metadata and orientations 1–8; PNG/WebP alpha; default-white and
user-selected JPEG backgrounds; malformed/truncated containers; APNG/animated
WebP rejection; AVIF/SVG and unsupported-pair rejection; measured resource
boundaries; object URL cleanup; output MIME/signatures/naming; and ZIP contents.
Playwright starts the one built artifact locally and uses no remote converter.

### Platform prerequisites

- GitHub Actions with read-only default `GITHUB_TOKEN` permissions.
- Protected `main` and a GitHub `production` environment requiring maintainer
  approval.
- Only version tags whose commits are on protected `main` may deploy.
- A dedicated Netlify site with both Git-triggered builds and production
  auto-publishing disabled. Preview uploads remain off until the exact-artifact
  mechanism is verified.
- GitHub secret scanning and push protection enabled where available.
- DNS/TLS for `convert.alexjungean.com` configured after the first approved
  production deploy is ready.

### Future GitHub Actions supply-chain baseline

This is a Node-only project. Future workflows may use only actions directly
required for checkout, Node setup, artifact transfer, and the explicitly
approved security checks; do not add Python or uv setup.

At activation, verify each action against its current official repository and
runtime, then pin it to a reviewed full 40-character commit SHA. Mutable major,
minor, tag, or branch references are forbidden. Record the human-readable
release corresponding to each SHA in a comment and let Dependabot propose,
never auto-merge, reviewed SHA updates.

---

## 3. Intended workflow files, jobs, and triggers

The following display names are stable branch-protection interfaces.

### `.github/workflows/ci.yml`

**Triggers:** `pull_request`, pushes to `main`, and `workflow_dispatch`.

Use Node 22 and npm caching keyed by `package-lock.json`. Static checks may run
independently, but the release candidate is built exactly once:

- `CI / lint`

  ```bash
  npm run lint
  ```

- `CI / typecheck`

  ```bash
  npm run typecheck
  ```

- `CI / unit`

  ```bash
  npm test
  ```

- `CI / build`

  ```bash
  npm ci --ignore-scripts
  npm run build
  ```

- `CI / artifact-tests` — retain the content-addressed build output, start that
  exact artifact without rebuilding, and run E2E, accessibility, registry,
  browser-capability, measured-limit, cleanup, offline, and privacy-boundary
  tests against it.

The artifact handoff mechanism and artifact shape must be verified with the
installed Next.js/Netlify adapter before this workflow is created. No downstream
job or deploy provider may rebuild source.

Run Chromium on every pull request and Firefox/WebKit on protected `main` and
tags, expanding to all pull requests when runtime permits.

Conversion-specific release blockers:

- the registry is exactly `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`,
  `PNG → WebP`, `WebP → JPEG`, and `WebP → PNG`;
- every published pair, route, metadata entry, and sitemap entry comes from the
  same typed registry;
- unsupported pairs render 404 and never enter the sitemap;
- pixel dimensions, alpha behavior, quality, and output MIME/extension match
  the selected conversion;
- JPEG output uses the background selected before processing, initialized to
  `#FFFFFF`; orientation is preserved visually and metadata is stripped;
- animation, AVIF, SVG, malformed/truncated input, MIME/extension/signature
  conflicts, identity pairs, and silent encoder fallback are rejected;
- AVIF stays unpublished until a future compatibility matrix and release are
  separately approved;
- measured resource ceilings and runtime browser capability gates pass;
- all six pairs work offline after bundled same-origin assets/codecs load;
- object URLs, workers, and retained buffers are released on every cleanup path;
- mixed batches preserve independent progress and error state;
- individual and ZIP downloads match visible output names and formats;
- network interception proves anonymous source bytes remain local; and
- keyboard/mobile users complete the primary workflow.

### `.github/workflows/security.yml`

**Triggers:** `pull_request`, pushes to `main`, weekly `schedule`, and
`workflow_dispatch`.

- `Security / dependency-review` — review lockfile changes and run
  `npm audit --audit-level=high` on `main`, schedule, and releases.
- `Security / codeql` — JavaScript/TypeScript CodeQL.
- `Security / secret-scan` — redacted Gitleaks pull-request scan and scheduled
  full-tree scan.
- `Security / privacy-boundary` — Playwright network assertion rejecting image
  source/derived bytes, filenames, file-linked dimensions, payload fingerprints,
  or any processing-stage/third-party request.
- `Security / route-registry` — fail when a generated route/sitemap/metadata
  entry exists without an implemented, tested pair or when user-controlled
  format names escape the typed registry.

Configure Dependabot weekly for npm and GitHub Actions. Pin actions to reviewed
commit SHAs and manually review conversion/codec, archive, Next.js, and Netlify
adapter upgrades.

### Netlify deploy previews

Netlify Git integration must not create an independent second build. Preview
automation remains blocked until current Netlify documentation and a rehearsal
prove how to upload the exact content-addressed candidate artifact without
building it again. Record the immutable deploy ID, artifact digest, and actual
status context before making that context required. Preview configuration must
contain no production-only secret.

### `.github/workflows/release.yml`

**Triggers:** version tags matching `v*` and `workflow_dispatch` for dry runs.

1. `Release / verify` verifies that the tag commit is on protected `main`,
   version/changelog metadata match, all required checks passed once for that
   commit, and the retained artifact digest/deploy ID matches the tested
   build-once candidate. It does not rebuild or rerun artifact tests.
2. `Release / deploy-production` enters the protected `production`
   environment and promotes the exact previewed/tested immutable deploy. Do not
   rebuild or run a deploy command with a build flag. No command is specified
   here: release automation is blocked until a current, supported Netlify API
   or UI exact-deploy promotion mechanism is verified and documented.

3. `Release / smoke-production` verifies canonical HTTPS, redirects, headers,
   footer, implemented pair routes, one representative conversion per
   published output codec, 404 behavior for an unsupported pair, and no source
   upload.

Production auto-publish from `main` remains disabled.

## 4. Exact staged implementation checklist

### Stage A — create the testable application

- [ ] Scaffold Next.js App Router + TypeScript under Node 22.
- [ ] Add and commit `package.json` and `package-lock.json`.
- [ ] Add the six stable scripts above.
- [ ] Implement one typed conversion-pair registry.
- [ ] Generate routes, sitemap, metadata, UI choices, and compatibility checks
      from that registry.
- [ ] Configure Vitest and Playwright with deterministic codec fixtures.
- [ ] Add unit tests for registry invariants, serializers, validators,
      dimensions/quality, names, and ZIP assembly.
- [ ] Add browser tests for image fidelity and alpha/orientation behavior.
- [ ] Add JPEG-background, animation/AVIF/SVG rejection, malformed/truncated,
      capability, measured-limit, and object URL lifecycle fixtures/tests.
- [ ] Add network interception that fails on any processing request or
      third-party resource and an offline all-pairs suite.
- [ ] Add E2E and automated accessibility tests.
- [ ] Run every command and one clean production build locally in WSL; run
      artifact tests against that exact output without rebuilding.

### Stage B — add non-deploying workflows

- [ ] Add `ci.yml` and `security.yml` with minimal permissions.
- [ ] Pin actions by commit SHA and cancel superseded pull-request runs.
- [ ] Run and review one redacted full-history secret scan.
- [ ] Open a test pull request and record the exact status names.
- [ ] Inject lint, type, unit, registry, E2E, a11y, and source-upload failures;
      confirm each blocks.
- [ ] Require checks only after every context has completed once.

### Stage C — enable previews

- [ ] Verify from current Netlify documentation and a rehearsal how the exact
      tested candidate artifact becomes an immutable preview deploy.
- [ ] Link a dedicated Netlify site only after that mechanism is approved.
- [ ] Confirm Node 22 and current Next.js adapter behavior.
- [ ] Enable exact-artifact preview uploads while Git builds and production
      auto-publish remain disabled.
- [ ] Verify representative pair routes, unsupported 404, sitemap, headers,
      indexing, footer, browser matrix, mobile, and keyboard flow.
- [ ] Confirm preview deploys receive no production secret.

### Stage D — enable production

- [ ] Create the `production` environment and reviewer rule.
- [ ] Add site-scoped Netlify credentials there only.
- [ ] Verify and document the current API/UI mechanism that promotes the exact
      tested preview deploy to production without rebuilding; do not invent a CLI command.
- [ ] Add release automation only after that mechanism passes a rehearsal.
- [ ] Dry-run release verification without deployment.
- [ ] Approve and verify the first production deploy.
- [ ] Rehearse promoting and restoring immutable Netlify deploy IDs without rebuilding.
- [ ] Add DNS/TLS and canonical redirects after the site is ready.

## 5. Required branch protection checks

Protect `main` with pull requests, at least one approval, stale-approval
dismissal, resolved conversations, linear history, and no force pushes or
deletions.

Required checks:

- `CI / lint`
- `CI / typecheck`
- `CI / unit`
- `CI / build`
- `CI / artifact-tests`
- `Security / dependency-review`
- `Security / codeql`
- `Security / secret-scan`
- `Security / privacy-boundary`
- `Security / route-registry`
- the confirmed Netlify deploy-preview context

Release jobs remain tag/environment gates.

## 6. Dependency, security, and secret scanning

- Require `package-lock.json` and fail manifest/lock drift.
- Review every lockfile diff; run `npm audit --audit-level=high` weekly and for
  releases.
- Treat codecs, WASM, image parsers, ZIP libraries, route generation, Next.js,
  and Netlify adapters as high-review changes.
- Run CodeQL and redacted Gitleaks; enable GitHub push protection.
- Test CSP/security headers that prohibit analytics, telemetry, remote logging,
  third-party scripts, remote codecs, and upload calls on tool routes.
- Fail if any request receives source/derived bytes, filenames, file-linked
  dimensions, previews, or conversion payload fingerprints.
- Generate and retain a release SBOM when artifact tooling is introduced.

## 7. Deployment environments and approvals

| Environment | Purpose | Approval |
|-------------|---------|----------|
| Local WSL | Development and browser-local conversion tests | Developer |
| Netlify Deploy Preview | Pull-request review | Automatic; no production secrets |
| `production` | `convert.alexjungean.com` | Manual maintainer approval from protected tag |

The image-only MVP has no Supabase or R2 deployment.

## 8. Secrets and credentials inventory

Never include values.

| Name | Stored in | Scope |
|------|-----------|-------|
| `GITHUB_TOKEN` | GitHub-provided | Read-only CI; narrowly expanded only if release metadata is created |
| `NETLIFY_AUTH_TOKEN` | GitHub `production` secret | Deploy this Netlify site only |
| `NETLIFY_SITE_ID` | GitHub `production` variable/secret | File Conversion site identifier |

Do not provision unused Supabase, R2, upload, or server-conversion credentials.
Canonical URL and supported-format configuration are not secrets.

## 9. Release and rollback procedure

### Release

1. Merge a fully reviewed pull request with all required non-deploying checks.
2. Update version/changelog and create an annotated unique `vX.Y.Z` tag on
   protected `main`.
3. For that tag, install from the lockfile, build the release candidate once,
   run the complete browser/codec artifact suite once against that exact output,
   and create an immutable non-production deploy from the same bytes.
4. Let `Release / verify` validate the retained check evidence, artifact digest,
   pair-registry digest, and deploy ID without rebuilding or rerunning the suite.
5. Approve promotion of the exact tested immutable deploy only through the
   separately verified current Netlify API/UI mechanism.
6. Require production smoke success before release notes.
7. Record tag, commit, Netlify deploy ID, Node/npm/lockfile versions, published
   pair registry digest, tests, and known limitations.

Do not reuse or move a failed tag.

### Rollback

Use only the separately verified current Netlify API/UI mechanism to restore the
last known-good immutable deploy ID without rebuilding it. Release automation
and rollback remain blocked until that mechanism is documented and rehearsed.
Then rerun production smoke against its pair registry, revert the faulty change
by pull request, and issue a new patch release. Remove a broken pair through
code/review; do not leave an indexable route claiming unsupported conversion.

## 10. First-run validation checklist

- [ ] Node 22 and locked install are visible in every job.
- [ ] Exact branch-check names appear on a test pull request.
- [ ] Fork pull requests receive no production credentials.
- [ ] Lint, type, unit, build, and artifact-test
      (E2E/a11y/registry/privacy) failures block.
- [ ] Published route/sitemap/metadata sets exactly match the typed registry.
- [ ] An unsupported pair is 404 and absent from sitemap.
- [ ] AVIF remains unpublished unless a future compatibility matrix and release
      are separately approved.
- [ ] Source-byte upload is detected and fails.
- [ ] MIME/signature/extension, orientation/metadata, alpha/JPEG background,
      animation/AVIF/SVG rejection, malformed/truncated input, capability,
      measured-limit, and cleanup fixtures pass.
- [ ] All six pairs pass offline after same-origin assets/codecs load.
- [ ] Netlify preview works with no production secret.
- [ ] Preview deploy ID/digest matches the build-once artifact and production
      promotion does not rebuild it.
- [ ] Push to `main` cannot publish production.
- [ ] A release pauses for production approval and production smoke passes.
- [ ] The prior Netlify deploy can be restored and verified.

## 11. Maintenance ownership

The repository maintainer owns branch rules, workflow/action pins, Node/npm,
Netlify access, release records, and quarterly credential review. The
conversion owner owns the typed registry and codec compatibility fixtures. The
design owner reviews E2E accessibility, mobile, and keyboard acceptance.

Review security findings weekly, actions/adapter behavior monthly, browser and
codec support on every release, and rollback after deployment changes. Never
add a route before its conversion implementation and tests are release-ready.

## Final activation guard

**Do not activate yet.** First create the Next.js/TypeScript source scaffold,
package manifest and lockfile, typed pair registry, test configurations, and
real lint, typecheck, unit, E2E, accessibility, build, route-registry, and
privacy-boundary tests. Until those exist and pass locally against one exact
build artifact—and protected `main`, approval controls, synthetic fixtures,
measured limits, browser gates, and a verified exact-deploy promotion mechanism
exist—no workflow file, preview automation, or production deployment should be added.
