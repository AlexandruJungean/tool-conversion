# CI/CD Implementation Guide

## Status: do not activate yet

This runbook applies when the FileFlip implementation begins. Do not create the
workflow files yet: the repository has no Next.js source scaffold,
`package.json`, lockfile, test configuration, or automated tests.

The anonymous image-conversion MVP is browser-local. CI/CD must prove that
boundary and must not activate Supabase, R2, server conversion, or upload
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
- real unit, E2E, accessibility, and browser-network privacy tests; and
- a reviewed Node 22 Netlify/Next.js production build.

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

Tests need small deterministic JPEG, PNG, and WebP fixtures and AVIF fixtures
only when AVIF support is implemented and codec tests pass. Include alpha,
orientation/metadata, dimensions, quality settings, invalid/truncated input,
unsupported source/target pairs, mixed batches, output naming, and ZIP
contents. Playwright starts the built application locally and does not use a
remote converter.

### Platform prerequisites

- GitHub Actions with read-only default `GITHUB_TOKEN` permissions.
- Protected `main` and a GitHub `production` environment requiring maintainer
  approval.
- Only version tags whose commits are on protected `main` may deploy.
- Netlify Git integration with deploy previews enabled and production
  auto-publish from `main` disabled.
- GitHub secret scanning and push protection enabled where available.
- DNS/TLS for `convert.alexjungean.com` configured after the first approved
  production deploy is ready.

### GitHub Actions runtime baseline (August 2026)

Before activating any workflow, verify the current official action release and
confirm its `action.yml` uses `runs.using: node24`. The minimum approved baseline
at the date of this guide is:

- `actions/checkout@v7`;
- `actions/setup-node@v7` for Node workflows;
- `astral-sh/setup-uv@v10` for Python/uv workflows, when applicable;
- `gitleaks/gitleaks-action@v3` for Gitleaks, when applicable.

The `node-version` input selects the application runtime and is independent from
the action's internal Node 24 runtime. Do not copy older Node 20 action majors or
use `ACTIONS_ALLOW_USE_UNSECURE_NODE_VERSION`. Configure Dependabot for
`github-actions` updates after the workflow is activated.

---

## 3. Intended workflow files, jobs, and triggers

The following display names are stable branch-protection interfaces.

### `.github/workflows/ci.yml`

**Triggers:** `pull_request`, pushes to `main`, and `workflow_dispatch`.

Use Node 22, npm cache keyed by `package-lock.json`, and a fresh
`npm ci --ignore-scripts` per independent job.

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
  npm run build
  ```

- `CI / e2e`

  ```bash
  npm run build
  npm run test:e2e
  ```

- `CI / accessibility`

  ```bash
  npm run build
  npm run test:a11y
  ```

Run Chromium on every pull request and Firefox/WebKit on protected `main` and
tags, expanding to all pull requests when runtime permits.

Conversion-specific release blockers:

- every published pair, route, metadata entry, and sitemap entry comes from the
  same typed registry;
- unsupported pairs render 404 and never enter the sitemap;
- pixel dimensions, alpha behavior, quality, and output MIME/extension match
  the selected conversion;
- AVIF is unpublished until its encode/decode compatibility matrix passes;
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
  bytes, filenames, payload fingerprints, or unexpected third-party calls.
- `Security / route-registry` — fail when a generated route/sitemap/metadata
  entry exists without an implemented, tested pair or when user-controlled
  format names escape the typed registry.

Configure Dependabot weekly for npm and GitHub Actions. Pin actions to reviewed
commit SHAs and manually review conversion/codec, archive, Next.js, and Netlify
adapter upgrades.

### Netlify deploy previews

Netlify Git integration creates a preview for each non-draft pull request using
the existing Node 22 build:

```bash
npm ci --ignore-scripts && npm run build
```

Record the exact emitted status context before making it required. The intended
label is `Netlify / Deploy Preview`; use the provider's observed context if it
differs. Preview configuration contains no production-only secret.

### `.github/workflows/release.yml`

**Triggers:** version tags matching `v*` and `workflow_dispatch` for dry runs.

1. `Release / verify` repeats lint, typecheck, unit, build, all-browser E2E,
   accessibility, dependency audit, registry, and privacy checks. It verifies
   tag/version/changelog consistency and that the commit is on protected
   `main`.
2. `Release / deploy-production` uses the protected `production` environment
   and the Netlify CLI pinned in `devDependencies`:

   ```bash
   npx netlify deploy --build --prod --message "${GITHUB_REF_NAME}"
   ```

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
- [ ] Add network interception proving source bytes remain local.
- [ ] Add E2E and automated accessibility tests.
- [ ] Run every command and the Netlify build locally in WSL.

### Stage B — add non-deploying workflows

- [ ] Add `ci.yml` and `security.yml` with minimal permissions.
- [ ] Pin actions by commit SHA and cancel superseded pull-request runs.
- [ ] Run and review one redacted full-history secret scan.
- [ ] Open a test pull request and record the exact status names.
- [ ] Inject lint, type, unit, registry, E2E, a11y, and source-upload failures;
      confirm each blocks.
- [ ] Require checks only after every context has completed once.

### Stage C — enable previews

- [ ] Link a dedicated Netlify site.
- [ ] Confirm Node 22 and current Next.js adapter behavior.
- [ ] Enable deploy previews and disable production auto-publish.
- [ ] Verify representative pair routes, unsupported 404, sitemap, headers,
      indexing, footer, browser matrix, mobile, and keyboard flow.
- [ ] Confirm preview builds receive no production secret.

### Stage D — enable production

- [ ] Create the `production` environment and reviewer rule.
- [ ] Add site-scoped Netlify credentials there only.
- [ ] Pin Netlify CLI and add `release.yml`.
- [ ] Dry-run release verification without deployment.
- [ ] Approve and verify the first production deploy.
- [ ] Rehearse restoring the previous immutable Netlify deploy.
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
- `CI / e2e`
- `CI / accessibility`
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
- Never send source files, filenames, conversion payload fingerprints, or
  preview contents to analytics/error reporting.
- Test CSP/security headers and block unapproved third-party requests on the
  conversion route.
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
| `NETLIFY_SITE_ID` | GitHub `production` variable/secret | FileFlip site identifier |

Do not provision unused Supabase, R2, upload, or server-conversion credentials.
Canonical URL and supported-format configuration are not secrets.

## 9. Release and rollback procedure

### Release

1. Merge a reviewed pull request with all checks and deploy preview green.
2. Update version/changelog and run the full browser/codec matrix.
3. Create an annotated unique `vX.Y.Z` tag on protected `main`.
4. Let `Release / verify` complete.
5. Approve the protected production deployment.
6. Require production smoke success before release notes.
7. Record tag, commit, Netlify deploy ID, Node/npm/lockfile versions, published
   pair registry digest, tests, and known limitations.

Do not reuse or move a failed tag.

### Rollback

Publish the last known-good immutable deployment from Netlify Deploys, rerun
production smoke against its pair registry, then revert the faulty change by
pull request and issue a new patch release. Remove a broken pair from the
registry through code and review; do not leave an indexable route that claims
unsupported conversion.

## 10. First-run validation checklist

- [ ] Node 22 and locked install are visible in every job.
- [ ] Exact branch-check names appear on a test pull request.
- [ ] Fork pull requests receive no production credentials.
- [ ] Lint, type, unit, build, E2E, a11y, registry, and privacy failures block.
- [ ] Published route/sitemap/metadata sets exactly match the typed registry.
- [ ] An unsupported pair is 404 and absent from sitemap.
- [ ] AVIF remains unavailable until its browser/fixture matrix passes.
- [ ] Source-byte upload is detected and fails.
- [ ] Netlify preview works with no production secret.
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
privacy-boundary tests. No workflow or production deployment should precede
those prerequisites.
