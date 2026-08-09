# Prompt for a new implementation conversation

Copy the text below into a new Cursor conversation opened from this repository.

---

You are working in the private repository `tools-conversion`
located in Ubuntu/WSL under `~/projects/tools-conversion`.

First read `README.md` and the complete `IMPLEMENTATION-PLAN.md`. Treat the plan as
the approved scope and source of truth. Do not broaden the product without asking.

The product working title is **FileFlip**, publicly reachable later at
`https://convert.alexjungean.com`. It is part of the Jungean Tools suite by Alexandru Jungean.

Hard constraints:

- Next.js App Router + TypeScript + Tailwind CSS
- Deploy on Netlify
- Supabase for database/auth when needed
- Cloudflare R2 for object storage when needed
- Git remotes stay on SSH
- Visual branding MUST match the portfolio site (dark slate `#222` / `#181818`, brand teal `#678b9e`, Clash Display + Inter). See `docs/BRANDING-AND-DESIGN-SYSTEM.md`.
- No account required for the free MVP path
- Do not invent fake metrics, testimonials, or SEO claims

MVP focus for this repo:

Image conversions client-side + a few document pairs; SEO pages for top conversion keywords.

Explicitly out of scope for the first build:

Video conversion, unlimited batch, API, custom output settings.

Start with Phase 0 only:

1. Confirm docs vs latest library choices (do not invent versions; use current stable)
2. Scaffold the Next.js app with branding tokens and a usable empty shell
3. Implement only the MVP focus above
4. Add `.env.example`, Netlify config, basic SEO (title/description/OG), sitemap stub
5. Document exact next steps in `docs/CURRENT-STATE.md`

Stop after Phase 0 / MVP shell and ask for approval before premium features, auth, or billing.
If a technical constraint contradicts the plan, state the evidence and propose the smallest correction.

---
