# Product specification

## Product

**Working name:** FileFlip
**Category:** Conversion Tool
**Domain:** `https://convert.alexjungean.com`

A browser-first file converter, beginning with reliable image conversions and scalable SEO routes.

## User promise

> Convert images without giving up your files.

Copy must describe only behavior that is implemented and tested. Never invent
traffic, user counts, testimonials, security certifications, file limits, or guarantees.

## Primary users

- A visitor who needs the core task immediately without creating an account.
- A small business owner or developer who values a clean, understandable workflow.
- A mobile visitor who must complete the task without a desktop-only control.

## Required MVP behavior

1. Convert JPEG, PNG, and WebP in-browser; add AVIF only when codec tests pass.
2. Select input files after choosing, or automatically detecting, a supported source format.
3. Choose target format and compatible quality/dimension settings.
4. Process up to 10 files with independent progress and errors.
5. Preview compatible outputs and download individual files or a ZIP.
6. Generate real, useful pages for implemented conversion pairs from one typed registry.
7. Keep the anonymous image-conversion path free of server uploads.

## Out of scope

- PDF/DOCX, audio, video, HEIC, TIFF, ICO, and arbitrary SVG conversion in the first release.
- Pretending Canvas output is lossless or that every browser supports every codec.
- Accounts, payments, API access, or asynchronous server conversion jobs.

## UX principles

- The homepage is the tool; do not bury it below a generic marketing hero.
- One dominant action per state.
- Explain privacy at the point where users select sensitive data/files.
- Preserve user input through recoverable errors, but clear sensitive data when required.
- Show exact, actionable errors instead of generic “Something went wrong.”
- Do not require login for the MVP primary workflow.

## Required routes

- `/` — converter with source and target selectors
- `/convert/[pair]` — implemented conversion pages generated from a typed registry
- `/privacy` — client-side processing disclosure
- `/terms` — acceptable use and warranty limitations

## Completion criteria

- Every published pair is driven by the same typed registry used by the converter.
- Pixel dimensions and selected quality behave consistently for batch outputs.
- Source bytes remain local in the anonymous MVP.
- Unsupported pair routes produce a 404 and are absent from the sitemap.
- The primary workflow is usable by keyboard and on a narrow viewport.
