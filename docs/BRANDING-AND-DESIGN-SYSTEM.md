# Branding and design system

This tool is part of the **Jungean Tools** suite. Visual language follows the
portfolio site `alexandru-jungean-website` / [alexjungean.com](https://alexjungean.com).

## Brand tokens (mandatory)

| Token | Value | Use |
|---|---|---|
| `--color-brand` | `#678b9e` | Primary CTA, accents, focus rings |
| `--color-brand-light` | `#8aacbb` | Hover / highlights |
| `--color-brand-rgb` | `103, 139, 158` | translucent washes `rgba(brand, a)` |
| `--bg` | `#222222` | Default page background |
| `--bg-deep` | `#181818` | Hero / denser sections |
| `--text` | `#f1f4f4` | Primary text |
| `--text-secondary` | `#bfbfbf` | Supporting copy |
| `--text-muted` | `#8f8f8f` | Meta / hints |
| `--error` | `#d66f6f` | Errors |

## Typography

- Display / headings: **Clash Display** (500/600)
- Body: **Inter** (400/600)
- Source: Fontshare / self-hosted woff2 (copy licensed font files into `public/fonts` when scaffolding the app)

## UI rules

- Dark-first (`color-scheme: dark`)
- One primary action per viewport for the tool surface
- No card soup in the hero; the tool control surface *is* the hero
- Radius ~ `0.5rem` for controls
- Subtle surfaces: `rgba(255,255,255,0.03)` panels, brand wash `rgba(103,139,158,0.06)`
- Motion: 2–3 intentional transitions (dropzone active, progress, result reveal) — no noisy particle kits
- Footer: “A tool by Alexandru Jungean”

## Product accent note

Accent may lean emerald for conversion UI, but shell/nav/footer stay portfolio-branded.

Do **not** default to purple-on-white, cream+terracotta newspaper, or generic AI SaaS gradients.

## Voice

- Direct, technical, calm
- Promise only what the free tier actually does
- Privacy claims must match architecture (client-side vs server upload)
