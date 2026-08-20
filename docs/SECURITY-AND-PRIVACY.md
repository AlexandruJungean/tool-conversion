# Security and privacy

## Threat model

Protect against:

- accidental disclosure through requests, logs, metadata, object URLs, or third-party resources;
- malformed/untrusted inputs and resource exhaustion;
- parser/decoder ambiguity, output-format fallback, and animation first-frame surprises;
- object URL, worker, buffer, and listener leaks;
- misleading privacy/security claims.

The product does not protect a user from a compromised device, a malicious
browser extension, or recipient screenshots.

Format, pair, orientation, alpha, and rejection rules are in
[`PRODUCT-SPEC.md`](PRODUCT-SPEC.md). Lifecycle and worker bounds are in
[`ARCHITECTURE.md`](ARCHITECTURE.md).

## Browser-local boundary

On `/` and `/convert/[pair]`, source and derived bytes, filenames, dimensions
tied to files, previews, and payload fingerprints must remain in browser memory.
Tool routes must load no analytics, telemetry, remote logging, third-party
script, remote codec, upload client, or hidden pixel. Code, fonts, workers, and
codecs must be bundled and served from the same origin.

No analytics environment variable belongs to the MVP contract. CSP and other
headers must restrict scripts, workers, images, fonts, and connections to the
minimum same-origin/blob requirements proven by the implementation. A future
feature may not weaken these routes without a separate threat model and approval.

## Required adversarial evidence

- Synthetic malformed, length-conflicting, and truncated containers fail before
  output; no partial-decode or remote fallback occurs.
- MIME/extension/signature conflicts, AVIF, SVG, APNG, animated WebP, identity
  pairs, and non-registry pairs fail locally.
- Orientation/metadata and PNG/WebP alpha/JPEG-background fixtures prove exact behavior.
- Boundary fixtures at and above every measured byte/pixel/edge/batch ceiling
  demonstrate deterministic rejection without freezing or unbounded memory.
- Network interception rejects any third-party request and any processing-stage
  request. Assertions cover URLs, headers, and bodies for fixture filenames,
  dimensions, source/derived byte markers, and fingerprints without logging payloads.
- After route and same-origin codec assets load, all six pairs pass with networking disabled.
- Cleanup tests prove no live object URL or worker remains after remove, reset,
  cancellation, completed-download cleanup, or unmount.

Do not weaken privacy/security claims, or add a pair route, without that evidence.
