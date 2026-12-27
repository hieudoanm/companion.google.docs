---
title: Installation
order: 2
---

# Installation

Google Docs Companion ships as a dual-manifest browser extension.

| Browser                  | Variant       | Guide                                                      |
| ------------------------ | ------------- | ---------------------------------------------------------- |
| Chrome / Edge / Chromium | MV3           | [Extension install](../guides/how-to-install-extension.md) |
| Firefox                  | MV2           | [Extension install](../guides/how-to-install-extension.md) |
| Safari (macOS 13+)       | MV3 (wrapped) | see below                                                  |

## Prebuilt artifacts

Release assets are on the
[downloads](https://hieudoanm.github.io/companion.google.docs/downloads/) page:

- `google-docs-companion-v3.{crx,zip}` — Manifest V3 (Chromium)
- `google-docs-companion-v2.{xpi,zip}` — Manifest V2 (Firefox)
- `google-docs-companion-safari.zip` — Safari app extension (macOS 13+)

## Scripted install

```sh
# from the latest release
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.google.docs/master/scripts/install.sh | bash

# or build from a local checkout
./scripts/install-local.sh --chrome    # or --firefox
```

Both scripts unpack the extension into a directory you then load in the
browser's developer mode — see
[how to install the extension](../guides/how-to-install-extension.md).

## Safari

`google-docs-companion-safari.zip` contains `Google Docs Companion.app` — a
small native host app that embeds the MV3 build as a Safari web extension:

1. Unzip and move `Google Docs Companion.app` to `/Applications`.
2. Open the app once. It is ad-hoc signed, so right-click → **Open** the first
   time and confirm the Gatekeeper prompt.
3. Enable the extension in **Safari → Settings → Extensions**.

The extension then works exactly like the Chromium build — the same content
script, floating widget, and Crossref lookup run inside Safari.

## Permissions

| Permission / host  | Why                                                        |
| ------------------ | ---------------------------------------------------------- |
| `docs.google.com`  | the content script runs inside Google Docs documents       |
| `api.crossref.org` | metadata lookup for the pasted DOI — the only network call |
| `storage`          | remembers the last-used citation style                     |

No analytics, no remote code, no accounts.
