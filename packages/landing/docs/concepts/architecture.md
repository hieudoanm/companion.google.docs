---
title: Architecture
order: 6
---

# Architecture

## Pieces

```text
popup (browser action)          content script (docs.google.com)
        │                               │
        └───────────┬───────────────────┘
                    ▼
        background service worker / event page
                    │  fetch api.crossref.org/works/{doi}
                    ▼
        normalised citation metadata
                    ▼
        content script automates the citations sidebar
```

- **Popup / in-document panel** — collects the DOI input and the citation style,
  then messages the background worker.
- **Background** — the only piece with network access. Parses the DOI
  (`features/crossref/doi.ts`), calls the Crossref API
  (`features/crossref/api.ts`), and normalises the work record into a
  Google-Docs-shaped citation (`features/crossref/normalize.ts`).
- **Content script** — receives the normalised citation and drives the real
  Google Docs UI: opens **Tools → Citations**, selects style and source type,
  adds contributor rows, fills fields, and waits for the save button to enable
  (`features/google-docs/automation.ts`, `dom.ts`, `fields.ts`). It also hosts
  the lorem ipsum flow: `features/lorem/generate.ts` produces the text and
  `features/google-docs/insert.ts` types it into the editor through the hidden
  input surface, segmenting blank lines into paragraph breaks.

## Design rules

- **Dependency-free runtime** — content script and popup use only Web Extension
  APIs; no remote code, analytics, or telemetry.
- **The user stays in control** — the extension fills the form but never presses
  the final _Add citation source_ button.
- **Style-aware field mapping** — MLA, APA, and Chicago render different forms;
  field aliases (e.g. DOI vs. Standard number) are matched by label.

## Builds

One TypeScript codebase builds both targets with Vite:

- `dist/v3` — Manifest V3 for Chromium browsers (service worker background)
- `dist/v2` — Manifest V2 for Firefox (event page background)
