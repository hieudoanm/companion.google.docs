# packages/extensions — Google Docs Companion browser extension

`@google-docs-companion/browser` — accepts a DOI or DOI URL, fetches metadata
from the public Crossref API, and automates Google Docs' built-in
**Tools → Citations** sidebar to create a citation source. Also inserts
generated lorem ipsum placeholder text at the cursor. TypeScript, webpack
dual build. See `browsers/AGENTS.md` for details.

## Features

- **DOI → citation** — bare DOIs, `doi:` prefixes, and `https://doi.org/…`
  links resolved via Crossref (`features/crossref/`), normalized, and added
  as Google Docs citation sources (`features/google-docs/`).
- **Lorem ipsum** — inserts generated placeholder text at the cursor
  (`features/lorem/`).

## Layout

- `browsers/src/background/index.ts` — runtime listener for Crossref lookups
- `browsers/src/content/index.ts` — in-document DOI panel + add-citation
  message handling
- `browsers/src/popup/index.ts` — browser-action popup wiring
- `browsers/src/features/{crossref,google-docs,lorem}/` — feature modules
- `browsers/dist/v2` + `dist/v3` — built bundles; `safari/` — xcodegen
  project wrapping the MV3 build as a Safari web extension (macOS 13+, via
  `make safari`)

Ships as **two variants**: MV3 (`dist/v3`, Chrome/Edge/Chromium and modern
Firefox) and MV2 (`dist/v2`, Firefox/legacy).

## Commands

Run inside `browsers/` (install from repo root first):

```bash
pnpm typecheck && pnpm lint:check && pnpm test
pnpm build            # webpack -> dist/v2 + dist/v3
make lint && make zip|xpi|crx   # web-ext lint + package artifacts
make safari           # Safari web extension wrapper (macOS)
```

## Conventions

- Runtime code stays dependency-free; content scripts and popup use only Web
  Extension APIs. No analytics, telemetry, remote code, or backend — Crossref
  access belongs in `src/features/crossref/`.
- Google Docs DOM access belongs in `src/features/google-docs/`; keep it
  isolated and defensive (Google's DOM is not a stable API).
- Artifact names `google-docs-companion-v{2,3}.{zip,xpi,crx}` are a contract
  shared with `scripts/install*.sh` and the landing downloads page.
