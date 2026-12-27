# 09 — Testing strategy

## Layers

| Layer           | Tool                | Covers                                    |
| --------------- | ------------------- | ----------------------------------------- |
| Unit            | vitest              | DOI parsing, normalisation, field mapping |
| DOM automation  | vitest + jsdom      | sidebar fill on Docs-like + GM3 fixtures  |
| Typecheck       | `tsc --noEmit`      | whole extension                           |
| Lint            | eslint, web-ext     | code + manifest/store compliance          |
| Live validation | headless Chrome/CDP | real Google Docs form, MLA/APA/Chicago    |

## Fixtures

- Docs-like citation form fixture — classic DOM shape.
- GM3/Wiz fixture — current production selectors.
- Mixed corporation/person contributor fixture.

## Acceptance criteria

- `pnpm typecheck` + `pnpm lint:check` + `pnpm test` + `pnpm build` green;
  extension coverage stays at or above the configured 80% thresholds.
- `web-ext lint` zero errors on both dist variants.
- `make package` produces all six artifacts.
- Live run: sidebar opens, correct style + source type selected, contributors
  and fields filled, submit button enabled — for each of MLA, APA, Chicago.

## Landing

- vitest unit tests for sitemap/downloads data.
- `next build` static export must produce `out/` with all docs routes.
