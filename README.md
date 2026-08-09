# FileFlip (`tools-conversion`)

Universal file converter with SEO landing pages per conversion pair.

A **Jungean Tools** project by Alexandru Jungean — visual brand aligned with [alexjungean.com](https://alexjungean.com).

| Item | Value |
|---|---|
| Working title | **FileFlip** (alts: Swapify, Morphit) |
| Planned URL | `https://convert.alexjungean.com` |
| Repo path (WSL) | `~/projects/tools-conversion` |
| Stack | Next.js + TypeScript + Tailwind · Supabase · Cloudflare R2 · Netlify |
| Stage | Documentation scaffold only (no app code yet) |

## Tagline

> Flip any file. Any format.

## MVP focus

Image conversions client-side + a few document pairs; SEO pages for top conversion keywords.

## Read first

1. [IMPLEMENTATION-PLAN.md](IMPLEMENTATION-PLAN.md) — approved scope
2. [START-PROMPT.md](START-PROMPT.md) — paste into a new Cursor chat to start building
3. [docs/BRANDING-AND-DESIGN-SYSTEM.md](docs/BRANDING-AND-DESIGN-SYSTEM.md)
4. [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
5. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)
6. [docs/PRODUCT-SPEC.md](docs/PRODUCT-SPEC.md)
7. [docs/ROADMAP.md](docs/ROADMAP.md)

## Exact WSL setup

```bash
source ~/.nvm/nvm.sh
cd ~/projects/tools-conversion
# After app scaffold exists:
# npm install --ignore-scripts
# npm run dev
```

Open with Cursor from WSL:

```bash
cd ~/projects/tools-conversion
cursor .
```

## Infrastructure decisions

- **Database / Auth:** Supabase
- **Object storage:** Cloudflare R2 buckets (S3-compatible)
- **Deploy:** Netlify
- **Git remote:** SSH (`git@github.com:AlexandruJungean/tools-conversion.git`)

## Related planning source

Parent plan lives in the portfolio repo: `TOOLS-PROJECTS-PLAN.md` (tool specs and freemium model). Brand chrome for this suite follows the portfolio design system, not the temporary accent colors listed only as product-option notes in that plan.
