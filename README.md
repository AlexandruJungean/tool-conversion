# File Conversion

Convert images between JPEG, PNG, and WebP in the browser. Files are processed on your device and are never
uploaded.

**Live:** <https://convert.alexjungean.com>

![File Conversion](public/og.png)

## What it does

- Converts exactly six pairs: `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`, `PNG → WebP`, `WebP → JPEG`, and
  `WebP → PNG`.
- Processes several files in one batch and downloads them one by one or as a ZIP built in the browser.
- Applies the image orientation to the pixels and strips metadata.
- Keeps transparency for PNG and WebP. JPEG output is flattened onto white or a background you choose.
- Works without an account, with no analytics and no telemetry.

## How it works

```text
user files
-> MIME/extension + byte-signature + still-image validation
-> full local decode + orientation normalization
-> measured resource/capability gate
-> transform + same-origin worker encode
-> output MIME/signature verification
-> local preview/download or client-created ZIP
```

- One typed conversion registry drives the tool configuration, the route metadata and copy, and the sitemap,
  so a pair that is not in the registry cannot be reached.
- Source and converted bytes, filenames, dimensions, and previews never leave the browser. Assets and codecs
  are bundled same-origin, with no third-party scripts on tool routes.
- Animation, SVG, AVIF, same-format conversions, and every other pair are rejected.

## Stack

Next.js App Router, TypeScript, and Tailwind CSS, exported as a static `out/` artifact and hosted on Netlify.
Tests use Vitest for units and components and Playwright with axe for end-to-end and accessibility checks.

## Run locally

Requires Node 22 or newer.

```bash
npm ci --ignore-scripts
npm run dev
```

Checks:

```bash
npm run lint
npm run typecheck
npm test
npm run build
npm start
npm run test:e2e
```

`npm start` serves the built `out/` artifact, not the Next.js dev server. HTTP-only smoke test:
`BASE_URL=http://127.0.0.1:3000 npm run smoke`.

## Documentation

| Doc | What it covers |
|---|---|
| [Product spec](docs/PRODUCT-SPEC.md) | Product, registry, and completion contract |
| [Architecture](docs/ARCHITECTURE.md) | Runtime, workers, cleanup, network boundary |
| [Security and privacy](docs/SECURITY-AND-PRIVACY.md) | Threat model and privacy evidence |
| [UX and interaction](docs/UX-AND-INTERACTION.md) | First-page flow and interaction states |
| [Testing](docs/TESTING-AND-QUALITY.md) | Fixtures, suite, and release checks |

## Limits

Still images only. HEIC, TIFF, ICO, AVIF, SVG, and animated images are not supported.

## Related tools

Part of a set of free browser tools listed at [alexjungean.com/tools](https://alexjungean.com/tools):

- [File Compression](https://compress.alexjungean.com) ([source](https://github.com/AlexandruJungean/tool-compression))
- [QR Generator](https://qr.alexjungean.com) ([source](https://github.com/AlexandruJungean/tool-qr-generator))
- [Password Generator](https://password.alexjungean.com) ([source](https://github.com/AlexandruJungean/tool-password-generator))
- [Internet Speed Test](https://speed.alexjungean.com) ([source](https://github.com/AlexandruJungean/tool-internet-speed))

## License

Proprietary. The source is public so it can be read and reviewed; copying, modifying, or reusing it needs
written permission. See [LICENSE](LICENSE).

Built by [Alexandru Jungean](https://alexjungean.com).
