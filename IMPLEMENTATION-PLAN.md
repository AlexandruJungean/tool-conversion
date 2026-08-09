# FileFlip — implementation plan

**Status:** approved for documentation scaffold; app code not started  
**Public URL (planned):** `https://convert.alexjungean.com`  
**Owner brand:** Alexandru Jungean / alexjungean.com  
**Deployment:** Netlify + Supabase + Cloudflare R2  
**Estimated first engineering slice:** 3–7 focused days for MVP after scaffold

## 1. Product decision

Build **FileFlip** (Swapify, Morphit as fallback names if domain/brand conflicts appear).

One-liner: Universal file converter with SEO landing pages per conversion pair.

Tagline: *Flip any file. Any format.*

Primary search intent: convert png to webp, pdf to docx online, file converter online.

## 2. Scope

### Included in MVP

- Image conversions client-side + a few document pairs; SEO pages for top conversion keywords.
- Dark UI matching portfolio branding
- Mobile-responsive single-purpose interface
- Download/export without signup
- Basic SEO: metadata, Open Graph, `robots.txt`, sitemap stub, `llms.txt` stub
- Footer credit: “A tool by Alexandru Jungean” linking to `https://alexjungean.com`

### Explicitly excluded from MVP

- Video conversion, unlimited batch, API, custom output settings.
- Stripe / payments
- Aggressive marketing landing fluff that delays the tool itself
- Uploading private user files to third-party “black box” APIs when client-side is viable

## 3. Architecture

```text
Browser (Next.js UI)
   |-- client-side processing when possible
   |-- Netlify Functions / Edge for privileged server work
   |
   +--> Supabase (Auth, Postgres, RLS) when accounts or durable records are required
   +--> Cloudflare R2 (private/public buckets) for temporary or durable blobs
```

Notes:

- Cloudflare R2 will store temporary conversion artifacts and optional user uploads.
- Supabase is reserved for auth, quotas, and premium metadata after MVP.
- Prefer privacy-preserving client-side processing for free image workflows.

### Likely libraries

Client: Canvas / WASM sharp where feasible, ffmpeg.wasm for audio MVP experiments  
Server later: puppeteer/html-to-pdf, mammoth, server FFmpeg

## 4. Branding

See `docs/BRANDING-AND-DESIGN-SYSTEM.md`. Portfolio tokens are mandatory for shell chrome.
Product accent nuance is allowed only as a secondary accent, never as a purple-indigo AI-default theme.

## 5. Domains and SEO

Planned subdomain: `convert.alexjungean.com`.

Subdomains under `alexjungean.com` do **not** automatically hurt the main portfolio SEO.
Google largely treats them as separate properties. Risks appear only if:

- you duplicate thin content across subdomain and apex
- you target identical commercial keywords with competing pages and no clear canonical strategy

Mitigations:

- Unique title/H1/meta per tool
- Cross-link suite pages with descriptive anchors
- Keep portfolio case-study pages distinct from tool utility pages
- Consider a dedicated `.app` domain later if a tool wins enough organic traffic to justify brand split

## 6. Phases

### Phase 0 — Scaffold (this repo state)

- Docs + env examples + Netlify placeholder
- No production traffic promise

### Phase 1 — MVP tool

- Working core UX on `convert.alexjungean.com`
- Deploy preview on Netlify

### Phase 2 — Hardening

- Tests, a11y pass, analytics, rate limits where needed

### Phase 3 — Premium

- Auth via Supabase, paid features, API keys

## 7. Definition of done for MVP

- User can complete the primary action in under 60 seconds without an account
- Branding recognizably matches alexjungean.com
- Deployed on Netlify with env vars documented
- No secrets in git
