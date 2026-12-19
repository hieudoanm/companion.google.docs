# assets/

Canonical branding and demo media for companion.google.docs tools.

## Layout

```text
assets/
├── branding/
│   ├── svg/           # canonical sources (logo.svg, og.svg)
│   └── png/           # generated output — never edit
├── demo/
│   ├── svg/           # demo.svg (SMIL-animated terminal), terminal.svg (static)
│   └── png/           # generated output — never edit
├── svg-to-png.sh      # svg/* -> png/* via rsvg-convert
└── sync-assets.sh     # branding -> packages/landing/public/
```

## Regenerating

```bash
assets/svg-to-png.sh     # requires rsvg-convert (brew install librsvg)
assets/sync-assets.sh    # copies logo.svg, renders og.png + favicon.ico
```

`sync-assets.sh` also renders `favicon.ico` when ImageMagick (`magick`) is
installed.

## Content rules

- `demo.svg`/`terminal.svg` show the real install flow: `install.sh` →
  `google-docs-companion-v3.zip` → `chrome://extensions` → a DOI pasted in a
  Google Doc resolving through Crossref into the citations sidebar. Keep demo
  text matching actual behaviour.
- Palette: Google Docs blue accents (`#1a73e8`, `#1557b0`) on the dark
  terminal theme (`#0b0b0b` bg, `#141414` window, `#ff8a5c` prompt,
  `#7dd3a8` success).
- `og.svg` is 1280x640; `logo.svg` is a 420x420 rounded mark used as the
  site favicon/logo.
