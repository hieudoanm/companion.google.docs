# AGENTS.md — packages/extensions/browsers

Scope: the `@google-docs-companion/browser` extension. It accepts a DOI or
DOI URL, fetches Crossref metadata through the background context, and fills
Google Docs' citations sidebar. Ships as two variants: MV3 (`dist/v3`,
Chrome/Edge/Chromium and modern Firefox) and MV2 (`dist/v2`, Firefox/legacy).
`make safari` additionally wraps the MV3 build as a Safari web extension for
macOS 13+ (`safari/`, xcodegen project).

## Structure

| Path                            | Holds                                                                   |
| ------------------------------- | ----------------------------------------------------------------------- |
| `src/background/index.ts`       | Runtime listener for Crossref lookups                                   |
| `src/content/index.ts`          | Floating in-document DOI/lorem widget + citation automation             |
| `src/features/crossref/`        | DOI extraction, API client, Crossref normalization, display summaries   |
| `src/features/floating-widget/` | Shadow DOM floating widget shell and controls                           |
| `src/features/google-docs/`     | DOM primitives, field mapping, citations-sidebar automation             |
| `public/manifest/v2\|v3/`       | Per-variant manifests (keep metadata in sync)                           |
| `public/icons/`                 | PNG icons + `icon.svg` source                                           |
| `vite.config.ts`, `Makefile`    | Dual build + zip/xpi/crx packaging; `make safari` wraps MV3 for macOS   |
| `safari/`                       | xcodegen project, host app + appex handler; `Resources/` synced from v3 |
| `dist/`, `download/`            | Build output + packaged artifacts (gitignored)                          |

## Commands

```bash
pnpm run typecheck   # tsc --noEmit
pnpm run test        # vitest + v8 coverage (jsdom; 80% thresholds)
pnpm run lint:check  # eslint
pnpm run format      # prettier
make build           # vite builds + assemble dist/v2 and dist/v3
make lint            # web-ext lint both variants
make package         # build + zip/xpi/crx artifacts in download/
make safari          # macOS only: download/google-docs-companion-safari.zip
```

`pnpm run test` and `pnpm run test:coverage` both enforce the 80%
line/branch/function/statement thresholds configured in `vitest.config.mts`.

## Conventions

- Strict TypeScript, no runtime dependencies, no remote code, analytics, or
  telemetry.
- Tests live in a `__tests__/` directory beside the unit they cover (for
  example `src/features/crossref/__tests__/doi.test.ts`).
- `features/crossref/doi.ts` is the only DOI parsing/canonicalization logic;
  `normalize.ts` owns Crossref-to-Google source mapping.
- Text insertion goes through `features/google-docs/insert.ts`: focus the
  `.docs-texteventtarget-iframe` capture surface and `execCommand` line by
  line (`insertParagraph` per newline — editors drop raw `\n` in insertText),
  with a clipboard-copy fallback. Never edit Google Docs DOM directly.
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

`pnpm run typecheck` + `pnpm run test` + `pnpm run lint:check` clean; `make
build` succeeds; `web-ext lint` has zero errors. Expected warnings include the
static `innerHTML` panel template, Firefox data-collection min-version notices,
and Firefox ignoring `background.service_worker` in the MV3 compatibility
manifest (`background.scripts` is intentionally present as its fallback).
