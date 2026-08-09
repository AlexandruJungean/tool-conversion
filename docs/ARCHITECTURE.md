# Architecture

## Runtime flow

```text
User files
-> signature/decoder validation
-> browser or WASM decode
-> transform + encode in Web Worker
-> Blob result
-> local download / ZIP

Typed conversion registry
-> tool configuration
-> route metadata + copy
-> sitemap entries
```

## Platform responsibilities

| Platform | Responsibility |
|---|---|
| Next.js / Netlify | UI, SEO, validation, and bounded control-plane endpoints |
| Supabase | Not required in the image-only MVP. Use it later for auth, quotas, jobs, and API keys. |
| Cloudflare R2 | Not required in the image-only MVP. Later server jobs must upload directly to private R2 using short-lived signed URLs. |

## Repository target

```text
src/
  app/              # routes, metadata, server boundaries
  components/       # accessible reusable UI
  features/         # product-specific UI + domain orchestration
  lib/              # env, security, external clients, utilities
  types/            # stable shared types only
tests/              # integration/e2e where separation is useful
supabase/
  migrations/       # only when the product requires persistence
public/
  fonts/            # licensed/self-hosted Clash Display + Inter assets
```

Adapt the structure to the actual scaffold; do not add empty abstraction layers.

## Engineering rules

- Server-only modules use clear boundaries and never enter client bundles.
- Environment validation fails early with safe messages.
- External APIs/storage are behind small typed adapters.
- User-provided content is untrusted at every boundary.
- Expensive browser work uses Web Workers where practical.
- Feature flags/limits are configured, documented, and enforced server-side when security-relevant.
- No shared service across the five tools until two implemented products prove the same stable need.
