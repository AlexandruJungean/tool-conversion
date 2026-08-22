# Branding and design system

The five products form a visually related **Jungean Tools** suite. The portfolio
at [alexjungean.com](https://alexjungean.com) is the source for the shared shell.

## Required tokens

| Token | Value | Purpose |
|---|---:|---|
| `--color-brand` | `#678b9e` | suite CTA, focus, links |
| `--color-brand-light` | `#8aacbb` | hover/highlight |
| `--background` | `#222222` | default page |
| `--background-deep` | `#181818` | hero/footer |
| `--text` | `#f1f4f4` | primary text |
| `--text-secondary` | `#bfbfbf` | supporting copy |
| `--text-muted` | `#8f8f8f` | metadata/hints |
| `--error` | `#d66f6f` | validation/destructive state |
| `--rule` | `#474644` | header/footer hairline |
| `--product-accent` | `#f43f5e` | restrained product-specific state |

The product accent is secondary. Navigation, typography, surfaces, footer, and
focus behavior must still be recognizably aligned with the portfolio.

## Typography

- Headings/display: **Clash Display**, weights 500 and 600.
- Body/UI: **Inter**, weights 400 and 600.
- Self-host the licensed `.woff2` files copied from the portfolio project.
- Use system fallbacks and `font-display: swap`.

## Visual rules

- Dark-first (`color-scheme: dark`).
- Rounded controls around `0.5rem`; avoid excessive pill styling.
- Subtle panels: `rgba(255,255,255,0.03)`.
- Brand wash: `rgba(103,139,158,0.06)`.
- Clear focus rings, strong contrast, and visible errors.
- Motion is functional and honors `prefers-reduced-motion`.
- Avoid generic purple AI gradients, decorative dashboard clutter, and card grids
  where a single focused tool surface is clearer.

## Voice

Direct, calm, technical, and precise. Use sentence case. Explain limitations near
the relevant control. Never use fear-based privacy copy.

## Footer

Every public page must render this visible attribution in the shared root-layout
footer, including on mobile and on the homepage tool surface:

> Developed by [Alexandru Jungean](https://alexjungean.com)

The rendered attribution line is exactly `Developed by Alexandru Jungean`. The
name is spelled and capitalized exactly **Alexandru Jungean**. The anchor opens
`https://alexjungean.com` in a new tab with `rel="noopener noreferrer"`. Do not
add `nofollow` or replace the link with plain text. If localization is
introduced, `developedBy` stays English “Developed by”; the linked name and URL
do not change. A compact legal-link row (Privacy, Terms, Cookies, Legal notice) sits
beside that attribution. Tests must still assert the exact attribution
text, destination, `_blank`, and `noopener noreferrer`.

```tsx
<p className="text-xs text-text-muted">
  Developed by{" "}
  <a
    href="https://alexjungean.com"
    target="_blank"
    rel="noopener noreferrer"
    className="transition-colors hover:text-text"
  >
    Alexandru Jungean
  </a>
</p>
```

Component and end-to-end tests must assert the exact text, destination,
`_blank`, and `noopener noreferrer`.

## Progressive disclosure

File input, detected source, and target are the first visual group. Keep the
compact target selector visible; it is not an advanced control. Show JPEG
background next to it only when relevant. Quality and dimensions use an
accessible **Advanced settings** disclosure, closed by default. The homepage
is the working converter; pair-route explanations stay below the tool, not
on `/`.
