---
title: Installation
order: 2
---

# Installation

Google Docs Companion ships as a dual-manifest browser extension.

| Browser                  | Variant | Guide                                                      |
| ------------------------ | ------- | ---------------------------------------------------------- |
| Chrome / Edge / Chromium | MV3     | [Extension install](../guides/how-to-install-extension.md) |
| Firefox                  | MV2     | [Extension install](../guides/how-to-install-extension.md) |

## Prebuilt artifacts

Release assets are on the
[downloads](https://hieudoanm.github.io/companion.google.docs/downloads/) page:

- `google-docs-companion-v3.{crx,zip}` — Manifest V3 (Chromium)
- `google-docs-companion-v2.{xpi,zip}` — Manifest V2 (Firefox)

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

## Permissions

| Permission / host  | Why                                                        |
| ------------------ | ---------------------------------------------------------- |
| `docs.google.com`  | the content script runs inside Google Docs documents       |
| `api.crossref.org` | metadata lookup for the pasted DOI — the only network call |
| `storage`          | remembers the last-used citation style                     |

No analytics, no remote code, no accounts.
