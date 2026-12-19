---
title: How to install the extension
order: 3
---

# How to install the extension

## Chromium (Chrome, Edge, Brave, Arc) — MV3

1. Download `google-docs-companion-v3.zip` from the
   [downloads](https://hieudoanm.github.io/companion.google.docs/downloads/)
   page, or run `scripts/install.sh`.
2. Unzip it into a permanent folder (the browser keeps loading it from there).
3. Open `chrome://extensions`, enable **Developer mode**, and choose **Load
   unpacked**.
4. Select the unzipped folder. The extension icon appears in the toolbar.

> The `.crx` artifact is provided for completeness, but current Chrome versions
> only install CRX files from the Web Store — prefer the unpacked `.zip` flow.

## Firefox — MV2

1. Download `google-docs-companion-v2.xpi`.
2. Open `about:debugging#/runtime/this-firefox` → **Load Temporary Add-on…** and
   pick the `.xpi` — or drag the `.xpi` onto `about:addons`.
3. Temporary add-ons are removed when Firefox restarts; for a permanent install,
   use an unzipped folder loaded the same way after each restart, or wait for
   the signed store listing.

## Verify it works

Open any editable Google Doc. A small **Google Docs Companion** panel appears in
the document corner. Paste a DOI and submit — the citations sidebar should open
with the form filled in. If it doesn't, see
[troubleshooting](troubleshooting.md).
