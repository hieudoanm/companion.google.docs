# @google-docs-companion/landing

Static landing site for
[companion.google.docs](https://hieudoanm.github.io/companion.google.docs/) —
promotes the Google Docs Companion browser extension and hosts the downloads
page and user documentation.

Next.js 16 App Router, static export (`output: "export"`), Tailwind CSS v4 +
DaisyUI 5, deployed to GitHub Pages under `/companion.google.docs/`.

## Commands

```bash
pnpm install
pnpm dev        # dev server on :3000
pnpm build      # static export → out/
pnpm lint
pnpm typecheck
pnpm test       # vitest
```

## Routes

- `/` — product page (hero, features, how-it-works, CTA)
- `/downloads/` — extension artifacts for Chromium (MV3) and Firefox (MV2)
- `/docs/` — user documentation rendered from `docs/` markdown
- `/sitemap.xml` — generated from `src/app/sitemap.ts`
