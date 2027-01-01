# Contributing to Google Docs Companion

Thanks for your interest! This is a small browser-extension project — keep
changes focused and idiomatic.

## Development setup

```bash
git clone https://github.com/hieudoanm/companion.google.docs
cd companion.google.docs

pnpm install
pnpm --filter @companion.google.docs/browser build    # extension → typescript/dist/v2 + dist/v3
pnpm --filter @companion.google.docs/landing dev      # landing site on :3000
```

Load `packages/extensions/browsers/typescript/dist/v3` via `chrome://extensions`
→ Load unpacked to test changes against a real Google Docs document.

## Ground rules

- **TypeScript**: `pnpm typecheck`, `pnpm lint:check`, `pnpm test` and
  `pnpm build` must pass across the workspace (extension + landing).
- **web-ext**: `make lint` in `packages/extensions/browsers` should have zero
  errors; known warnings are documented in the extension `AGENTS.md`.
- **Privacy**: the extension talks to the public Crossref API only — no
  analytics, telemetry, or remote code. Host permissions stay scoped to
  Google Docs.
- **Manifests**: keep the MV2 and MV3 manifests in sync (matches, name,
  version). Packaged artifact names are a contract with the landing
  downloads page.
- **Landing**: `output: "export"` stays; the build must produce a static
  `out/`.
- **Commits**: Conventional Commits (`feat:`, `fix:`, `docs:`, …) — enforced
  by commitlint via Husky.

## Pull requests

1. Fork and branch from `master`.
2. Run the validation commands above.
3. Open a PR with a clear Conventional Commit-style title and a short
   explanation of the _why_.

## Reporting issues

Use the [issue tracker](https://github.com/hieudoanm/companion.google.docs/issues).
For citation bugs, include the DOI you tried — it is the entire reproduction
case.
