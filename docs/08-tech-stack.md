# 08 — Tech stack

## Extension (`packages/extensions/browsers/typescript`)

| Concern      | Choice                     | Notes                            |
| ------------ | -------------------------- | -------------------------------- |
| Language     | TypeScript (strict)        | single codebase → MV2 + MV3      |
| Bundler      | Vite                       | content/background entries       |
| Runtime deps | none                       | Web Extension APIs only          |
| Tests        | vitest + jsdom             | coverage-enforced DOM tests      |
| Lint/format  | eslint + prettier          | `lint`/`lint:check`/`format`     |
| Packaging    | make + zip + web-ext + crx | `google-docs-companion-v{2,3}.*` |
| Safari       | Swift/Xcode                | consumes `typescript/dist/v3`    |

## Landing (`packages/landing`)

| Concern   | Choice                                          |
| --------- | ----------------------------------------------- |
| Framework | Next.js 16 App Router, `output: "export"`       |
| Styling   | Tailwind CSS v4 + DaisyUI 5                     |
| Docs      | markdown + `marked`, static search index        |
| Deploy    | GitHub Pages, basePath `/companion.google.docs` |

## Workspace

pnpm 12 workspace + Turborepo; Node 26 (`.nvmrc`/`.node-version`).
Conventional Commits.

## Dependency policy

- Runtime code dependency-free — no remote code, analytics, telemetry.
- Dev dependencies pinned to exact versions; prefer releases at least a week
  old; no floating ranges.
