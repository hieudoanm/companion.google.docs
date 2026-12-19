# 04 — Architecture

## Components

```text
┌─────────────┐   ┌──────────────────────────────────────────┐
│ popup (UI)  │   │ content script (docs.google.com)         │
│ panel input │   │ in-document panel + sidebar automation   │
└──────┬──────┘   └───────────────────┬──────────────────────┘
       │          runtime messages    │
       └──────────────┬───────────────┘
                      ▼
          ┌───────────────────────┐        ┌────────────────────┐
          │ background worker     │ ─────▶ │ api.crossref.org   │
          │ doi.ts / api.ts /     │ fetch  │ /works/{doi}       │
          │ normalize.ts          │        └────────────────────┘
          └───────────────────────┘
```

### `features/crossref/`

- **`doi.ts`** — pure parser: bare DOI, `doi:` prefix, `doi.org`/`dx.doi.org`
  URLs; strips trailing punctuation; case-insensitive.
- **`api.ts`** — fetch wrapper; the only network code in the extension.
- **`normalize.ts`** — maps a Crossref work into the internal citation model:
  HTML entity decoding in titles, contributor splitting (person vs.
  corporation), date parts, journal fields, source-type mapping.

### `features/google-docs/`

- **`automation.ts`** — orchestrates the sidebar flow against GM3/Wiz
  selectors (`.appsKixCitationsSidebar*`).
- **`dom.ts`** — UI-interaction primitives: pointer-like mouse events with
  `clientX/clientY` (required by Google's Closure widgets), label
  normalisation (strips `(recommended)` and asterisks), visible-popup option
  lookup.
- **`fields.ts`** — declarative field-value mapping with label aliases per
  citation-style form variant.

### Process separation

- MV3: service worker background; MV2: event page. Same TypeScript source,
  both built with Vite from `packages/extensions/browsers`.
- The content script never fetches Crossref directly — the background worker
  owns network access, keeping the content script audit-simple.

## Failure isolation

Each automation step has a bounded wait; failure aborts the fill and surfaces
an error rather than leaving a half-filled form silently.
