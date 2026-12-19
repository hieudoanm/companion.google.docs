# 11 — Deployment

## Artifacts

`make package` in `packages/extensions/browsers` produces:

```
download/google-docs-companion-v2.{zip,xpi,crx}   # Firefox MV2
download/google-docs-companion-v3.{zip,xpi,crx}   # Chromium MV3
```

CI and `scripts/install.sh` depend on this naming.

## Install scripts

- `scripts/install.sh` — fetches assets from the `latest` GitHub release,
  unpacks/install per browser, prints exact next steps.
- `scripts/install-local.sh` — builds from the checkout, then the same flow.

## Landing deployment

`packages/landing` builds to static `out/` for GitHub Pages at
`https://hieudoanm.github.io/companion.google.docs/`. Production builds set
`basePath`/`assetPrefix` to `/companion.google.docs`.

## Brand assets

`assets/svg-to-png.sh` regenerates PNGs from canonical SVGs;
`assets/sync-assets.sh` copies branding into `packages/landing/public/`.
Both require `rsvg-convert`; favicon rendering also uses ImageMagick.

## Versioning

Extension and site share the repo; release tags cut from `master`. No Devin
attribution in commits; Conventional Commits style.
