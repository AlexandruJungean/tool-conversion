# Prompt for a dedicated implementation conversation

**Note:** Phase 0–3 already shipped. Treat this file as the historical Phase 0
prompt. Do not re-scaffold or unpublish the live pair routes.

Copy everything below the separator into a new Cursor conversation opened from
`~/projects/tool-conversion`.

---

You are implementing **FileFlip (Conversion Tool)** in the private repository
`tool-conversion`, located at `~/projects/tool-conversion` in Ubuntu/WSL.

Goal: Complete **Phase 0 only**: scaffold the local application and establish
the typed pair registry, synthetic fixtures, browser capability evidence,
privacy proofs, and measured resource ceilings. Do not implement or publish the
full MVP or pair SEO routes.

Before changing files, read in full:

1. `README.md`
2. `IMPLEMENTATION-PLAN.md`
3. every file under `docs/`

Treat them as the approved scope and source of truth. If code and docs diverge,
identify the evidence and make the smallest defensible correction; do not silently
broaden the product.

Hard platform constraints:

- Next.js App Router + React + TypeScript + Tailwind CSS
- `netlify.toml` is a non-runnable planning scaffold; do not deploy or create a
  Netlify site until package, lockfile, scripts, local build, tests, and release
  controls exist and pass
- No Supabase, Cloudflare R2, database, auth, storage, upload endpoint, remote
  processing service, or remote resource is part of Phase 0 or the anonymous MVP
- Git origin remains SSH: `git@github.com:AlexandruJungean/tool-conversion.git`
- Production domain: `https://convert.alexjungean.com`
- Use current stable dependencies installed through npm; do not invent versions
- Do not provision paid resources, alter DNS, or mutate a remote Supabase project
  without explicit user authorization
- Do not create workflows, CI, or deployment automation. Do not commit or push
  unless the user explicitly authorizes that separate action

Branding requirements:

- Match alexjungean.com: backgrounds `#222222` / `#181818`, primary brand `#678b9e`,
  Clash Display headings, Inter body text, restrained product accent `#10B981`
- The homepage is the tool—not a generic marketing page
- Responsive and keyboard-accessible; target WCAG 2.2 AA
- Every public page must show exactly “Developed by Alexandru Jungean”, with
  “Alexandru Jungean” linked to `https://alexjungean.com`, opening in a new tab
  with `rel="noopener noreferrer"`; copy the required JSX from
  `docs/FOOTER-REQUIREMENT.md` and test it

Approved product contract (documentation/registry source of truth):

- The registry is exactly `JPEG → PNG`, `JPEG → WebP`, `PNG → JPEG`,
  `PNG → WebP`, `WebP → JPEG`, and `WebP → PNG`.
- Tool routes are 100% local: no analytics, telemetry, third-party scripts,
  remote codecs, uploads, fingerprints, filenames, file-linked dimensions,
  source bytes, or derived bytes may leave the browser.
- Assets and codecs must be bundled and served from the same origin.
- Preserve visual orientation while stripping metadata by default. Preserve
  alpha in PNG/WebP outputs. Flatten JPEG output onto default white (`#FFFFFF`)
  or a user-selected background chosen before conversion.
- Reject animation, AVIF, SVG, same-format conversion, malformed/truncated
  input, unsupported MIME/signature/extension combinations, failed capability
  probes, and resources above measured ceilings. Never fall back to a server or
  another format.

Explicitly out of scope:

- Any Phase 1 product UI or SEO pair route beyond the minimum local harness
  needed to prove Phase 0.
- Identity conversion, animation, AVIF, SVG, PDF/DOCX, audio/video, HEIC, TIFF,
  ICO, accounts, payments, API access, server jobs, analytics, and telemetry.
- Any support/privacy/capacity claim without browser and network evidence.



Work autonomously only through this local Phase 0 scope:

1. Inspect the repository and report any pre-existing changes before editing.
2. Scaffold strict TypeScript, lint, typecheck, Vitest, Playwright, Tailwind, and
   the minimum local worker/codec harness needed for measurements. Use current
   stable npm dependencies; create or regenerate `package-lock.json`, verify it
   matches `package.json`, and prove `npm ci` works in Phase 0. Creating or
   verifying the lockfile does not authorize a commit or push.
3. Implement one typed registry containing only the six approved directed pairs
   and the exact MIME/signature/extension rules in `docs/PRODUCT-SPEC.md`.
4. Create only synthetic, redistributable fixtures; cover full decode, malformed/
   truncated files, metadata/orientation, alpha, JPEG background flattening,
   animation/AVIF/SVG rejection, MIME/extension mismatch, and output signatures.
5. Probe decode and encode in the approved browser/device matrix. Measure
   per-file bytes, decoded pixels, longest edge, batch totals, concurrency,
   timeout, and peak memory, then propose conservative ceilings from evidence.
6. Intercept every tool-route request. Prove initial requests are same-origin,
   no file-linked data or fingerprint is emitted, and all six pairs work offline
   after bundled assets/codecs load.
7. Run local lint, typecheck, tests, and a clean production build. Do not invoke
   Netlify, generate pair routes, or add workflow files.
8. Update `docs/CURRENT-STATE.md` and `docs/ROADMAP.md` with exact versions,
   commands, measurements, pass/fail evidence, and unresolved gates.
9. Stop and request explicit approval before any Phase 1/full-MVP work.

Do not add premium features, payments, fake testimonials/statistics, unimplemented
SEO claims, or unrelated refactors. Do not commit secrets or user-generated data.
No credentials or remote adapters are required or permitted for Phase 0.

At completion, summarize changed files, commands/results, compatibility and
resource measurements, privacy/offline evidence, and every remaining gate. Do
not create a Git commit unless I explicitly ask for one in that conversation.

First-page efficiency contract to preserve in Phase 0 decisions:

- Pair routes and `/` will put the drop/picker first and auto-convert valid
  same-source files without a separate Convert click.
- `/` will detect the first source locally and preselect `JPEG → WebP`,
  `PNG → WebP`, or `WebP → PNG`; the visible target selector can change it.
- JPEG background is a visible semantic control whenever JPEG is the target.
  Quality/dimensions remain in collapsed Advanced settings.
- Phase 0 must benchmark encoder defaults, responsiveness, and resource
  ceilings. Do not guess numeric values or build the complete Phase 1 UI.
- Treat `docs/UX-AND-INTERACTION.md` as normative and keep pair registry,
  routes, defaults, sitemap, tests, and UI consistent.

---
