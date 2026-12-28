# 04 — Architecture

## Components

```text
┌──────────────────────────────────────────┐
│ content script (docs.google.com)         │
│ floating widget + sidebar automation     │
└───────────────────┬──────────────────────┘
                    │ runtime message: DOI input
                    ▼
        ┌───────────────────────┐        ┌────────────────────┐
        │ background worker     │ ─────▶ │ api.crossref.org   │
        │ api.ts / normalize.ts │ fetch  │ /works/{doi}       │
        └───────────────────────┘        └────────────────────┘
                    │
                    ▼
        normalised citation metadata returned to the content script
```

### `features/crossref/`

- **`doi.ts`** — pure parser: bare DOI, `doi:` prefix, `doi.org`/`dx.doi.org`
  URLs; strips trailing punctuation; case-insensitive.
- **`api.ts`** — fetch wrapper; the only network code in the extension.
- **`normalize.ts`** — maps a Crossref work into the internal citation model:
  HTML entity decoding in titles, contributor splitting (person vs.
  corporation), date parts, journal fields, source-type mapping.

### `features/floating-widget/`

- **`widget.ts`** — Shadow DOM shell for the in-page controls; isolates the
  widget styles and form markup from Google Docs' CSS.

### `features/google-docs/`

- **`automation.ts`** — orchestrates the sidebar flow against GM3/Wiz
  selectors (`.appsKixCitationsSidebar*`).
- **`dom.ts`** — UI-interaction primitives: pointer-like mouse events with
  `clientX/clientY` (required by Google's Closure widgets), label
  normalisation (strips `(recommended)` and asterisks), visible-popup option
  lookup.
- **`fields.ts`** — declarative field-value mapping with label aliases per
  citation-style form variant.

### Build ownership

- `packages/extensions/browsers/typescript/` owns the WebExtension source,
  typecheck/test/lint tooling, Vite builds, per-variant assembly and
  zip/xpi/crx packaging. Its outputs are `typescript/dist/v2` and
  `typescript/dist/v3`.
- `packages/extensions/browsers/swift/` owns the Safari host app, extension
  handler and Xcode packaging. It consumes only the generated MV3 artifact by
  syncing `typescript/dist/v3` into `swift/Resources/`; it does not compile or
  reference TypeScript sources directly.
- The parent `packages/extensions/browsers/Makefile` delegates into those two
  directories and keeps final artifacts in the shared `download/` directory.

### Process separation

- MV3: service worker background; MV2: event page. Same TypeScript source,
  both built with Vite from `packages/extensions/browsers/typescript`.
- The content script never fetches Crossref directly — the background worker
  owns network access, keeping the content script audit-simple.

## Failure isolation

Each automation step has a bounded wait; failure aborts the fill and surfaces
an error rather than leaving a half-filled form silently.
