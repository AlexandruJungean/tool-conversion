# UX and interaction contract

Pair route: **drop/pick images → automatic fixed-pair conversion → download**.
Homepage: **drop/pick same-source images → local detection → recommended target
→ automatic conversion**. No marketing or settings gate precedes input.

## First viewport

```text
Suite header (logo · File Conversion · Other tools)
From / To selectors
JPEG background only when JPEG target
Drop zone / Add images (page-wide drop overlay)
Queue/results (sticky beside the form from tablet up)
Advanced settings (collapsed)
Pair routes only: supporting copy/FAQ below
```

Pair routes preselect and lock the registry pair. On `/`, From may stay on
“Detect from file” or be chosen first; otherwise the first valid file
establishes the batch source. Other source types remain visible as mismatch errors.
Files dragged anywhere on the tool page are accepted. Remote URL imports are
prohibited; clipboard image files use normal local gates.

## Recommended homepage targets

| Source | Initial target | Rationale |
|---|---|---|
| JPEG | WebP | common web-oriented smaller-output path |
| PNG | WebP | preserves alpha while targeting web delivery |
| WebP | PNG | compatibility/editing-oriented lossless target |

These are visible recommendations, not hidden mutations. The compact selector
offers only the other registry-valid target. Changing target regenerates results.

## Quick path

1. Focus Add images. Detect signature/source locally.
2. Apply the route pair or visible recommended target.
3. Start conversion automatically after validation.
4. Show independent progress/errors and reveal outputs progressively.
5. Download individually or ZIP successful results.

JPEG output always displays its background control before/while conversion,
default `#FFFFFF`; changing it reprocesses output. It cannot be hidden in Advanced
because flattening changes visible semantics.

## Progressive controls

**Advanced settings** is closed initially:

- target-specific quality using measured numeric defaults;
- maximum width/height, aspect locked initially;
- Reset to recommended defaults.

No identity pair, arbitrary format, remote fetch, or unpublished registry path may
appear as an option.

## States and invalidation

`idle → source detected → validating → converting → partial results → complete`

Target, JPEG background, quality, or dimensions changes cancel stale jobs and
regenerate affected files. Reset clears files, URLs, workers, and settings. A
capability failure disables only the affected registry pair.

## Mobile, keyboard, and performance

Source/target controls remain compact on mobile; selected target is always
announced. Pair routes focus Add images. Tool interaction remains available while
bounded workers process. Same-origin codecs load lazily/at idle. Limits,
concurrency, and timeouts come from the measured ceilings.

## Release acceptance

Tool above fold; zero extra conversion click; registry/UI/routes/sitemap in sync;
visible JPEG background; Advanced closed; stale jobs cannot win; no remote fetch;
mixed-source mismatch clear; mobile/keyboard flow complete.
