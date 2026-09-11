# File Conversion

Browser-local still-image converter. Six registry pairs are published.

**Production:** <https://convert.alexjungean.com>
**Repo:** `https://github.com/AlexandruJungean/tool-conversion.git`

> Convert images without giving up your files.

## Stack

Next.js App Router, TypeScript, and Tailwind CSS, shipped as a static `out/`
artifact on Netlify. Tool routes use no database, auth, object storage, upload
endpoint, analytics, or telemetry. Visual system matches
[alexjungean.com](https://alexjungean.com).

## Product contract

Normative detail lives in [`docs/PRODUCT-SPEC.md`](docs/PRODUCT-SPEC.md). In short:

- Exactly six pairs: `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`, `PNG → WebP`,
  `WebP → JPEG`, `WebP → PNG`.
- Source and derived bytes, filenames, file-linked dimensions, previews, and
  fingerprints never leave the browser.
- Assets and codecs are bundled same-origin. No third-party scripts on tool routes.
- Orientation is applied to pixels; metadata is stripped. PNG/WebP keep alpha;
  JPEG flattens onto `#FFFFFF` or a user-chosen background.
- Animation, SVG, AVIF, identity conversions, and every other pair are rejected.

Public legal documents live at `/privacy`, `/terms`, `/cookies`, `/legal`,
`/acceptable-use`, `/copyright`, `/disclaimer`, `/accessibility`, `/licenses`,
and `/security`.

Do not add GitHub workflows, Search Console changes, or paid services without
explicit approval. Remaining production gates are in
[`docs/CURRENT-STATE.md`](docs/CURRENT-STATE.md).

## Local commands

```bash
cd ~/projects/tool-conversion
npm ci --ignore-scripts
npm run lint
npm run typecheck
npm test
npm run build
npm start
```

`npm start` serves the built `out/` artifact, not the Next.js dev server.
HTTP-only smoke: `BASE_URL=http://127.0.0.1:3000 npm run smoke`.

## Documentation

| File | Role |
|---|---|
| [docs/CURRENT-STATE.md](docs/CURRENT-STATE.md) | Live hosts, deploy IDs, open gates |
| [docs/PRODUCT-SPEC.md](docs/PRODUCT-SPEC.md) | Product, registry, and completion contract |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Runtime, workers, cleanup, network boundary |
| [docs/SECURITY-AND-PRIVACY.md](docs/SECURITY-AND-PRIVACY.md) | Threat model and privacy evidence |
| [docs/UX-AND-INTERACTION.md](docs/UX-AND-INTERACTION.md) | First-page flow and interaction states |
| [docs/BRANDING-AND-DESIGN-SYSTEM.md](docs/BRANDING-AND-DESIGN-SYSTEM.md) | Tokens, type, footer attribution |
| [docs/SEO-AND-CONTENT.md](docs/SEO-AND-CONTENT.md) | Indexing and copy rules |
| [docs/TESTING-AND-QUALITY.md](docs/TESTING-AND-QUALITY.md) | Fixtures, suite, and release checks |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Exact-artifact deploy and future CI |
