# Architecture

## Goals

- Fast perceived performance for the primary action
- Privacy-friendly defaults
- Cheap free tier (prefer browser CPU over always-on servers)
- Clear upgrade path to Supabase auth + Cloudflare R2 + paid processing

## Runtime topology

| Layer | Choice | Responsibility |
|---|---|---|
| UI | Next.js App Router on Netlify | Tool UX, SEO pages, light API routes |
| Auth / DB | Supabase | Accounts, quotas, durable records |
| Blobs | Cloudflare R2 | Temporary or durable object storage |
| CDN / DNS | Cloudflare + Netlify | Subdomain `convert.alexjungean.com` |

## MVP processing strategy

Image conversions client-side + a few document pairs; SEO pages for top conversion keywords.

Client libraries (planned): Canvas / WASM sharp where feasible, ffmpeg.wasm for audio MVP experiments

## Security baseline

- Never commit `.env`
- Service-role Supabase key only on server
- R2 credentials only on server
- Short-lived signed URLs for private objects
- Strict upload size/type validation when server receives files
- CSP / security headers via `netlify.toml`

## Observability

- Plausible or PostHog (privacy-first preference: Plausible)
- Structured logs in Netlify functions for server jobs
