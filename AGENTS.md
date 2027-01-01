# AGENTS.md — companion.google.docs

Guidance for AI agents working in this repository.

Google Docs Companion is a browser extension that accepts a DOI/DOI URL,
fetches metadata from the public Crossref API, and automates Google Docs'
built-in Tools → Citations sidebar to create a citation source.

## Structure

- `packages/extensions/browsers` — extension workspace split into
  `typescript/` (`@companion.google.docs/browser`, dual MV2/MV3 Vite build)
  and `swift/` (Safari wrapper). See its `AGENTS.md` for extension-specific
  rules.
- `packages/landing` — `@companion.google.docs/landing`, Next.js static export
  under `basePath: /companion.google.docs`, deployed to GitHub Pages. See its
  `AGENTS.md`.
- `assets/` — canonical branding SVG sources; `svg-to-png.sh` regenerates
  PNGs, `sync-assets.sh` copies into `packages/landing/public/`.
- `docs/` — product/technical specification (numbered `00`–`12` + `spec.md`).
- `scripts/` — `install.sh` (release artifacts) + `install-local.sh` (local
  build).
- `.github/workflows/` — extension quality/build/release automation and
  landing build/deploy to GitHub Pages.
- `README.md` — user setup, usage, limitations, privacy, and permissions.

## Commands

```bash
pnpm install
pnpm typecheck && pnpm lint:check && pnpm test && pnpm build
pnpm extension:package
./scripts/install-local.sh --chrome   # or --firefox
```

## Conventions

- Runtime code stays dependency-free; the content script uses only Web
  Extension APIs. No analytics, telemetry, remote code, or backend.
- Crossref access belongs in
  `packages/extensions/browsers/typescript/src/features/crossref/`; Google Docs
  DOM access belongs in
  `packages/extensions/browsers/typescript/src/features/google-docs/`.
- Keep DOI parsing and Crossref normalization pure and unit-tested where
  practical.
- Commit messages use Conventional Commits. Do not add AI attribution or
  co-author trailers.
- Artifacts are named `google-docs-companion-v{2,3}.{zip,xpi,crx}`; scripts,
  CI, and the downloads page depend on that naming.
- Shared landing molecules (`Navbar`, `Hero`, `Features`, `CTA`, `Footer`,
  `SectionHead`, `Terminal`, `ThemeToggle`) are byte-identical across
  `hieudoanm/*/packages/landing` repos — never fork them; pass content via
  props.
- Keep `output: "export"` in the landing `next.config.ts`; production
  `basePath` is `/companion.google.docs`.

## Validation

`pnpm typecheck`, `pnpm lint:check`, `pnpm test`, and `pnpm build` must pass
across the workspace (extension + landing). `make lint` in
`packages/extensions/browsers` should have zero web-ext errors; warnings are
documented in the extension AGENTS file. The landing build must produce a
static `out/` export.
