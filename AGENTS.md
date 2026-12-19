# AGENTS.md — companion.google.docs

Guidance for AI agents working in this repository.

Google Docs Companion is a browser extension that accepts a DOI/DOI URL,
fetches metadata from the public Crossref API, and automates Google Docs'
built-in Tools → Citations sidebar to create a citation source.

## Structure

- `packages/extensions/browsers` — `@google-docs-companion/browser`, dual
  MV2/MV3 Vite build. See its `AGENTS.md` for extension-specific rules.
- `scripts/install-local.sh` — builds and stages a local unpacked extension or
  XPI.
- `README.md` — user setup, usage, limitations, privacy, and permissions.

## Commands

```bash
pnpm install
pnpm typecheck && pnpm lint:check && pnpm test && pnpm build
pnpm extension:package
./scripts/install-local.sh --chrome   # or --firefox
```

## Conventions

- Runtime code stays dependency-free; content scripts and popup use only Web
  Extension APIs. No analytics, telemetry, remote code, or backend.
- Crossref access belongs in `src/features/crossref/`; Google Docs DOM access
  belongs in `src/features/google-docs/`.
- Keep DOI parsing and Crossref normalization pure and unit-tested where
  practical.
- Commit messages use Conventional Commits. Do not add AI attribution or
  co-author trailers.
- Artifacts are named `google-docs-companion-v{2,3}.{zip,xpi,crx}`; scripts and
  documentation depend on that naming.

## Validation

`pnpm typecheck`, `pnpm lint:check`, `pnpm test`, and `pnpm build` must pass.
`make lint` in `packages/extensions/browsers` should have zero web-ext errors;
warnings are documented in the extension AGENTS file.
