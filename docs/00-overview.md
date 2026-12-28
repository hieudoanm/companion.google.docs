# 00 — Overview

Product vision and scope for `companion.google.docs` (Google Docs Companion).

- **What it is:** a browser extension that improves Google Docs — currently
  turning a pasted DOI into a complete citation source in the built-in
  citations tool, using Crossref metadata.
- **Why it exists:** citing a paper in Google Docs means retyping metadata
  that publishers already deposit with Crossref; automating the form filling
  removes the tedious, error-prone part while leaving the user in control of
  the final save.
- **Surfaces:** `packages/extensions/browsers/typescript`
  (`@google-docs-companion/browser`, dual MV2/MV3 Vite build),
  `packages/extensions/browsers/swift` (Safari wrapper), `packages/landing`
  (static Next.js site), `assets/` branding, `scripts/install*.sh`.
- **Scope boundary:** dependency-free runtime — the content script uses
  only Web Extension APIs; no remote code, analytics, or telemetry. The only
  network call is the Crossref metadata lookup.
