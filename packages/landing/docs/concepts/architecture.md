---
title: Architecture
order: 6
---

# Architecture

## Pieces

```text
content script (docs.google.com)
floating widget + citations-sidebar automation
                    │
                    ▼
        background service worker / event page
                    │  fetch api.crossref.org/works/{doi}
                    ▼
        normalised citation metadata returned to the content script
```

- **Floating widget** — lives in the document, collects the DOI input and the
  citation style, then messages the background worker.
- **Background** — the only piece with network access. Parses the DOI
  (`features/crossref/doi.ts`), calls the Crossref API
  (`features/crossref/api.ts`), and normalises the work record into a
  Google-Docs-shaped citation (`features/crossref/normalize.ts`).
- **Content script** — receives the normalised citation in response and drives
  the real Google Docs UI: opens **Tools → Citations**, selects style and source
  type, adds contributor rows, fills fields, and waits for the save button to
  enable (`features/google-docs/automation.ts`, `dom.ts`, `fields.ts`). It also
  hosts the lorem ipsum flow: `features/lorem/generate.ts` produces the text and
  `features/google-docs/insert.ts` types it into the editor through the hidden
  input surface, segmenting blank lines into paragraph breaks.

## Design rules

- **Dependency-free runtime** — the content script uses only Web Extension APIs;
  no remote code, analytics, or telemetry.
- **The user stays in control** — the extension fills the form but never presses
  the final _Add citation source_ button.
- **Style-aware field mapping** — MLA, APA, and Chicago render different forms;
  field aliases (e.g. DOI vs. Standard number) are matched by label.

## Builds

One TypeScript codebase builds both targets with Vite:

- `typescript/dist/v3` — Manifest V3 for Chromium browsers (service worker
  background)
- `typescript/dist/v2` — Manifest V2 for Firefox (event page background)
