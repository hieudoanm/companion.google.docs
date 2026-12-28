# 10 — Implementation plan

## Phase 0 — foundation ✅

- pnpm workspace + Turborepo, TypeScript strict, eslint/prettier.
- Dual MV2/MV3 Vite build + `make package` artifacts.

## Phase 1 — DOI → citation core ✅

- DOI parser, Crossref client, normaliser with unit tests.
- Floating in-document widget input.

## Phase 2 — sidebar automation ✅

- GM3/Wiz selectors, pointer-like DOM events, per-contributor scoping.
- Style-aware field mapping (MLA vs APA/Chicago form variants).
- Live validation against Google Docs in all three styles.

## Phase 3 — distribution ✅

- `scripts/install.sh` + `scripts/install-local.sh`.
- Branding assets + sync scripts.

## Phase 4 — landing + docs ✅

- Static Next.js site: product page, downloads, user documentation.
- This specification set.

## Phase 5 — future (P1)

- Release automation in CI (extension checks + `latest` release assets).
- Store listings (Chrome Web Store, AMO) for signed installs.
- Additional Google Docs improvements.
