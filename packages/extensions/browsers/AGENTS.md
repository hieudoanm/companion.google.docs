# AGENTS.md — packages/extensions/browsers

Scope: the `@google-docs-companion/browser` extension. It accepts a DOI or DOI
URL, fetches Crossref metadata through the background context, and fills Google
Docs' citations sidebar. The WebExtension implementation lives in `typescript/`;
the Safari wrapper lives in `swift/`. The two are deliberately separate build
ownership boundaries.

Ships as two variants: MV3 (`typescript/dist/v3`, Chrome/Edge/Chromium and
modern Firefox) and MV2 (`typescript/dist/v2`, Firefox/legacy). `make safari`
wraps the MV3 build as a Safari web extension for macOS 13+.

## Structure

- `typescript/` — WebExtension package, Vite builds, tests, manifests and icons
- `typescript/src/background/index.ts` — runtime listener for Crossref lookups
- `typescript/src/content/index.ts` — floating in-document DOI/lorem widget and
  citation automation
- `typescript/src/features/crossref/` — DOI extraction, API client, Crossref
  normalization and display summaries
- `typescript/src/features/floating-widget/` — Shadow DOM widget shell and
  controls; there is no toolbar popup
- `typescript/src/features/google-docs/` — DOM primitives, field mapping and
  citations-sidebar automation
- `typescript/src/features/lorem/` — lorem ipsum generation
- `typescript/public/manifest/v2|v3/` — per-variant manifests; keep metadata in
  sync
- `typescript/Makefile` — MV2/MV3 build and zip/xpi/crx packaging into the
  shared parent `download/` directory
- `swift/` — xcodegen project, Swift host app and Safari web-extension handler
- `swift/Resources/` — generated copy of `typescript/dist/v3`; do not edit it
- `download/` — final shared artifacts:
  `google-docs-companion-v{2,3}.{zip,xpi,crx}` plus the Safari zip

Dependency direction is artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`. Do
not make the Xcode project depend on TypeScript sources.

## Commands

Run from `packages/extensions/browsers`:

```bash
make build          # vite builds + assemble typescript/dist/v2 and dist/v3
make package        # + download/google-docs-companion-v{2,3}.{zip,xpi,crx}
make safari         # refresh the TypeScript build, sync swift/Resources, xcodebuild
make lint           # web-ext lint both built variants
make lint-check     # eslint without --fix
make typecheck      # tsc --noEmit
make test           # vitest + v8 coverage; 80% thresholds
make format         # prettier
make format-check   # prettier check
```

The root Makefile only delegates. TypeScript package commands can also be run
inside `typescript/`:

```bash
pnpm run typecheck
pnpm run test
pnpm run lint:check
pnpm run format
```

## Conventions

- Strict TypeScript, no runtime dependencies, no remote code, analytics, or
  telemetry.
- Tests live in a `__tests__/` directory beside the unit they cover (for example
  `typescript/src/features/crossref/__tests__/doi.test.ts`).
- `features/crossref/doi.ts` is the only DOI parsing/canonicalization logic;
  `normalize.ts` owns Crossref-to-Google source mapping.
- Text insertion goes through `features/google-docs/insert.ts`: focus the
  `.docs-texteventtarget-iframe` capture surface and `execCommand` line by line
  (`insertParagraph` per newline — editors drop raw `\n` in insertText), with a
  clipboard-copy fallback. Never edit Google Docs DOM directly.
- Google Docs automation is best-effort because there is no public citations
  API. Prefer accessibility labels and text over generated GM3/Wiz class names;
  use the `appsKixCitationsSidebar*` classes only as fallback anchors.
- Synthetic clicks need pointer-like `mousedown`/`mouseup`/`click` sequences
  with viewport coordinates. Plain `.click()` is not reliable for Google Docs
  menus/selects.
- The live citations form is style-dependent: APA/Chicago journal-article forms
  expose DOI fields; MLA exposes Standard number plus access-date fields.
  Account for this instead of assuming one fixed field set.
- Corporation/literal contributors require checking the contributor row's
  Corporation/organisation checkbox before filling the replacement name field.
- Runtime code must not use browser-only DOM globals in the background worker.

## Validation

`pnpm run typecheck` + `pnpm run test` + `pnpm run lint:check` clean inside
`typescript/`; `make build` succeeds; `make lint` has zero web-ext errors.
Expected warnings include the static `innerHTML` panel template, Firefox
data-collection min-version notices, and Firefox ignoring
`background.service_worker` in the MV3 compatibility manifest
(`background.scripts` is intentionally present as its fallback). Run
`make package` and, on macOS, `make safari` before publishing artifacts.
