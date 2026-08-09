# Testing and quality

## Required scripts

```json
{
  "scripts": {
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:e2e": "playwright test",
    "build": "next build"
  }
}
```

Install current stable tools through npm; the snippet defines command names, not versions.

## Test pyramid

- Unit: serializers, validators, token/crypto helpers, calculations, and registries.
- Component: inputs, errors, keyboard flow, result state, and footer contract.
- Integration: browser/server/storage/database boundaries with safe test fixtures.
- E2E: one happy path plus expired/invalid/failure behavior appropriate to the product.

## Product acceptance cases

- Every published pair is driven by the same typed registry used by the converter.
- Pixel dimensions and selected quality behave consistently for batch outputs.
- Source bytes remain local in the anonymous MVP.
- Unsupported pair routes produce a 404 and are absent from the sitemap.
- The primary workflow is usable by keyboard and on a narrow viewport.

## Cross-project release checks

- Chromium, Firefox, and WebKit coverage for browser-dependent features.
- Mobile viewport and keyboard-only workflow.
- Automated accessibility scan plus manual focus/order review.
- No unexpected console errors, hydration errors, or failed network calls.
- Production build and Netlify preview succeed.
- Security headers and indexing directives match route sensitivity.
- Footer link contract passes.
