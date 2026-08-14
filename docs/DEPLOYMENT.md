# Deployment

**Status:** future runbook only. There is no application, package manifest,
lockfile, build artifact, Netlify site, workflow, or deployment to run today.

## Environments

| Environment | URL |
|---|---|
| Local | `http://localhost:3000` |
| Preview | Netlify Deploy Preview |
| Production | `https://convert.alexjungean.com` |

## Netlify

- Do not link or deploy this repository while `netlify.toml` is a non-runnable
  planning scaffold.
- Activation requires application code, `package.json`, committed
  `package-lock.json`, stable local scripts, synthetic fixtures, passing tests,
  a clean local production build, protected `main`, required review, and a
  protected production approval control.
- The future candidate must be installed once from its lockfile, built once,
  and tested against that exact immutable output. Preview and production must
  consume the same content-addressed artifact; they must not rebuild source.
- Any production deploy invocation that includes a build step is prohibited
  because it creates an untested second build.
- Do not invent a Netlify CLI promotion command. Release automation remains
  blocked until current Netlify documentation and a local rehearsal verify an
  API or UI mechanism that promotes the exact tested deploy/artifact to
  production. Record its deploy ID and digest in release evidence.
- At activation, verify the selected Node version and Next.js adapter behavior
  against the installed versions and current Netlify documentation.
- Configure only approved environment names in Netlify, never values in committed files.

## Browser-local deployment boundary

The future site will serve only the application and bundled same-origin assets,
fonts, workers, and codecs. Tool routes will use no Supabase, object storage,
remote codec, upload endpoint, third-party script, analytics, or telemetry.
No such resource or credential may be provisioned for this MVP.

## DNS

Add the `convert` subdomain only after an exact-artifact production mechanism
has been verified, the release gates pass, and the user explicitly authorizes
the remote change. Follow Netlify's current custom-domain target; do not guess a
CNAME. Verify TLS and canonical redirects after DNS propagation.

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
