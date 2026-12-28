# Google Docs Companion browser extension

A browser extension that turns a DOI or DOI link into a source in Google Docs'
built-in **Tools → Citations** sidebar using public Crossref metadata. It also
inserts generated lorem ipsum placeholder text at the document cursor.

## Install

### Development (load unpacked)

```bash
pnpm install
make build        # produces typescript/dist/v2 and typescript/dist/v3
```

- **Chrome / Edge**: `chrome://extensions` → Developer mode → _Load unpacked_ →
  select `typescript/dist/v3`.
- **Firefox**: `about:debugging#/runtime/this-firefox` → _Load Temporary Add-on_
  → select `typescript/dist/v2/manifest.json` (temporary) or package `.xpi` for
  a permanent install.

### Packaged builds

```bash
make package      # zip + xpi + crx → download/
```

Artifacts: `google-docs-companion-v{2,3}.{zip,xpi,crx}` in `download/`.

## Develop

```bash
pnpm install
make typecheck       # tsc --noEmit
make test            # vitest with 80% coverage thresholds
make lint-check      # eslint
make lint            # web-ext lint both built variants
make format          # prettier
make build           # TypeScript build + assemble
make safari          # macOS: package the Swift/Safari wrapper
```

### Layout

```text
typescript/
  Makefile               MV2/MV3 build + zip/xpi/crx packaging
  vite.config.mts        ENTRY=content|background builds
  vitest.config.mts      80% coverage thresholds
  public/manifest/{v2,v3}/manifest.json
  public/icons/          extension icons
  src/
    background/index.ts  runtime messaging + Crossref fetch owner
    content/index.ts     floating-widget host and citation workflow
    features/crossref/   DOI parsing, API client and normalization
    features/floating-widget/ Shadow DOM in-page controls
    features/google-docs/ citations-sidebar automation and text insertion
    features/lorem/      lorem ipsum generation
    shared/              runtime types, messaging and logging
  dist/v2 dist/v3        assembled extensions (gitignored)
swift/                   SwiftUI host app + Safari web-extension wrapper
  Makefile               Safari .app/.appex packaging
  project.yml            xcodegen source for the Xcode project
  App/                   SwiftUI host app
  Handler/               SafariWebExtensionHandler
  Resources/             generated copy of typescript/dist/v3 — do not edit
download/                final shared artifacts (gitignored)
```

Dependency direction is one-way and artifact-based:
`typescript/src → typescript/dist/v3 → swift/Resources → Safari .appex/.app`.

## License

MIT
