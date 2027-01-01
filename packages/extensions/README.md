# packages/extensions — Google Docs Companion browser extension

`@companion.google.docs/browser` — accepts a DOI or DOI URL, fetches metadata
from the public Crossref API, and automates Google Docs' built-in **Tools →
Citations** sidebar to create a citation source. Also inserts generated lorem
ipsum placeholder text at the cursor. TypeScript, Vite dual build. See
`browsers/AGENTS.md` for details.

## Features

- **DOI → citation** — bare DOIs, `doi:` prefixes, and `https://doi.org/…` links
  resolved via Crossref (`typescript/src/features/crossref/`), normalized, and
  added as Google Docs citation sources
  (`typescript/src/features/google-docs/`).
- **Lorem ipsum** — inserts generated placeholder text at the cursor
  (`typescript/src/features/lorem/`).

## Layout

- `browsers/typescript/` — WebExtension package, Vite builds, tests, manifests
  and icons
- `browsers/typescript/src/background/index.ts` — runtime listener for Crossref
  lookups
- `browsers/typescript/src/content/index.ts` — floating in-document DOI/lorem
  widget and citation automation
- `browsers/typescript/src/features/{crossref,floating-widget,google-docs,lorem}/`
  — feature modules
- `browsers/typescript/dist/v2` + `browsers/typescript/dist/v3` — built bundles
- `browsers/swift/` — Swift/Xcode Safari wrapper consuming only the generated
  MV3 artifact
- `browsers/download/` — shared packaged artifacts

Ships as **two variants**: MV3 (`typescript/dist/v3`, Chrome/Edge/Chromium and
modern Firefox) and MV2 (`typescript/dist/v2`, Firefox/legacy).

## Commands

Run inside `browsers/` (install from the repository root first):

```bash
make typecheck && make lint-check && make test
make build            # vite -> typescript/dist/v2 + typescript/dist/v3
make lint             # web-ext lint both built variants
make zip|xpi|crx      # package artifacts into download/
make safari           # Safari web extension wrapper (macOS)
```

## Conventions

- Runtime code stays dependency-free; the content script uses only Web Extension
  APIs. No analytics, telemetry, remote code, or backend — Crossref access
  belongs in `typescript/src/features/crossref/`.
- Google Docs DOM access belongs in `typescript/src/features/google-docs/`; keep
  it isolated and defensive (Google's DOM is not a stable API).
- Artifact names `google-docs-companion-v{2,3}.{zip,xpi,crx}` are a contract
  shared with `scripts/install*.sh` and the landing downloads page.
