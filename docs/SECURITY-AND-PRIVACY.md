# Security and privacy

## Threat model

Protect against:

- accidental disclosure through logs, analytics, metadata, referrers, or public buckets;
- malformed/untrusted inputs and resource exhaustion;
- guessed/replayed bearer links where links exist;
- cross-user data access after accounts are introduced;
- misleading privacy/security claims.

The application cannot protect a user from a compromised device, malicious browser
extension, recipient screenshots, or a link voluntarily forwarded to another person.

## Product-specific controls

- Validate decoded content and output type; extensions alone are untrusted.
- Do not inject user-provided SVG/HTML into the DOM. SVG support requires sanitization and a separate threat review.
- Revoke object URLs and bound concurrent decoding to avoid memory exhaustion.
- No filenames, file contents, previews, or derived content in analytics.
- Unsupported pairs must return a clear UI state and a real 404 for nonexistent SEO routes.

## Supabase baseline

- RLS is enabled on every table in an exposed schema.
- Frontend code receives only the current publishable key, never a secret/service-role key.
- Authorization never trusts user-editable metadata.
- Views use `security_invoker` where applicable.
- Privileged database functions do not live in an exposed schema.
- Server operations using elevated keys are minimal, validated, and rate-limited.

## Cloudflare R2 baseline

- Buckets are private unless a reviewed feature explicitly requires public assets.
- Object keys are random and never derived directly from an untrusted filename.
- Signed URL TTL is minimal for the operation.
- CORS lists exact allowed origins, methods, and headers.
- Lifecycle cleanup complements—not replaces—application authorization and deletion.

## Logging and analytics

- Redact tokens, fragments, filenames, payloads, and user file/secret contents.
- Analytics events describe coarse UI actions only.
- Sensitive/tokenized routes load no third-party analytics.
- Error reports contain safe correlation IDs, not private inputs.

## Release gate

Do not publish privacy/security claims until tests provide evidence for each claim.
