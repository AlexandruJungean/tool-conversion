# Deployment

**Status:** production is live. Git builds stay disconnected. No workflow or
commit was created for this release.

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

Verified from current Netlify documentation (2026-08-16), not invented:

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
no Git repo, no build command.

First production deploy ID: `6a81cd2b2db1afeeaafa3d46`.

Do not provision Supabase, object storage, analytics, or upload credentials.

## DNS

Add `convert.alexjungean.com` only after a draft artifact has been smoked and
the user authorizes the remote DNS change.

Current Netlify external-DNS rule for a subdomain: first add the hostname on
the site, then create a **CNAME** whose host is `convert` and whose target is
the site-specific `*.netlify.app` hostname Netlify shows in Domain management.
Do not guess that hostname. Do not use the apex A-record `75.2.60.5` for this
subdomain.

TLS and canonical HTTPS are verified only after that CNAME exists.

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
