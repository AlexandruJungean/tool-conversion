# Deployment

**Status:** production is live. Git builds stay disconnected. Do not add
workflows, commits, or pushes for a release unless explicitly authorized.

## Environments

| Environment | URL |
|---|---|
| Local artifact | `http://127.0.0.1:3000` after `npm run build && npm start` |
| Preview | `https://6a81cd2b2db1afeeaafa3d46--fileflip-convert.netlify.app` |
| Production | `https://convert.alexjungean.com` |

## Exact artifact

The app is a static export (`output: "export"`). `npm run build` writes an
immutable `out/` directory. Preview and production must upload those bytes.
A deploy invocation that includes a build step is prohibited.

Verified from Netlify documentation (2026-08-16), not invented:

1. Draft / preview upload of a prebuilt directory:
   `netlify deploy --dir=out --no-build`
   Official CLI flag `--no-build`: do not run a build command before deploying.
2. Draft via API: create a deploy with `"draft": true` using the
   [file-digest or ZIP methods](https://docs.netlify.com/api-and-cli-guides/api-guides/get-started-with-api).
3. Promote or roll back the exact deploy ID:
   `POST /api/v1/sites/{site_id}/deploys/{deploy_id}/restore`
   Official API: restores that deploy and makes it the live site.

Do not use Git-triggered Netlify builds. `netlify.toml` sets `ignore = "exit 0"`
so an accidental Git connection skips the build. Git builds and production
auto-publish must also stay disabled in the Netlify UI.

`netlify deploy --prod` uploads files again as a new production deploy. Prefer
restore of the already-smoked draft ID so production is the same deploy, not a
second upload.

## Local rehearsal

```bash
npm ci --ignore-scripts
npm run lint
npm run typecheck
npm test
npm run build
npm start
# other terminal:
BASE_URL=http://127.0.0.1:3000 npm run smoke
E2E_PORT=3010 CI=1 npm run test:e2e
```

`npm start` serves `out/` with Netlify-style clean URLs, `404.html`, and
`public/_headers`. It does not run Next.js.

## Netlify site

Dedicated site `fileflip-convert` (`5ac74448-67e1-46b4-ac05-3b53aa1cdb8f`),
no Git repo, no build command. First production deploy ID:
`6a81cd2b2db1afeeaafa3d46`.

Do not provision Supabase, object storage, analytics, or upload credentials.

## DNS

`convert.alexjungean.com` is assigned on the dedicated site. The recorded
method: add the hostname on the site, then a **CNAME** whose host is `convert`
and whose target is the site-specific `*.netlify.app` hostname shown in Netlify
Domain management. Do not guess that hostname. Do not use the apex A-record
`75.2.60.5` for this subdomain.

TLS uses the existing `*.alexjungean.com` certificate.

## SSH repository

```text
git@github.com:AlexandruJungean/tool-conversion.git
```

In a fresh WSL session, unlock the existing passphrase-protected key before Git:

```bash
eval "$(ssh-agent -s)"
ssh-add ~/.ssh/id_ed25519
```

Do not replace the saved `origin` URL with HTTPS.

## Future CI/CD (not authorized)

Do not create `.github/workflows`, connect Git-triggered Netlify builds, or
enable production auto-publish until the maintainer explicitly authorizes it.
Test commands and privacy gates stay in [`TESTING-AND-QUALITY.md`](TESTING-AND-QUALITY.md).

When authorized, the pipeline must:

- install with `npm ci --ignore-scripts` on Node 22;
- build the static `out/` artifact **once** and run E2E, a11y, registry, and
  privacy tests against that exact artifact — no downstream job may rebuild;
- pin GitHub Actions to reviewed 40-character commit SHAs (no mutable tags);
- use read-only default `GITHUB_TOKEN`;
- protect `main` (pull requests, at least one approval, no force push) and a
  GitHub `production` environment that requires maintainer approval;
- deploy only from version tags whose commits are on protected `main`;
- promote and roll back only by restoring an already-smoked Netlify deploy ID.

Intended check names (create only when authorized):

- `CI / lint`, `CI / typecheck`, `CI / unit`, `CI / build`, `CI / artifact-tests`
- `Security / dependency-review`, `Security / codeql`, `Security / secret-scan`,
  `Security / privacy-boundary`, `Security / route-registry`
- `Release / verify`, `Release / deploy-production`, `Release / smoke-production`

Secrets (names only; never commit values): `NETLIFY_AUTH_TOKEN` and
`NETLIFY_SITE_ID` in the GitHub `production` environment. Do not provision
Supabase, R2, upload, or analytics credentials.

Activation order after authorization: non-deploying CI and security workflows
first; exact-artifact previews only after a documented rehearsal; production
promotion last.
