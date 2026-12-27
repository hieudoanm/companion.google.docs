---
title: Quickstart
order: 1
---

# Quickstart

## Install the extension

```sh
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.google.docs/master/scripts/install.sh | bash
```

Then load the unpacked extension as the script describes (`chrome://extensions`
→ Developer mode → Load unpacked). See
[how to install the extension](../guides/how-to-install-extension.md) for
Firefox and manual installs.

## Cite your first DOI

1. Open any Google Doc you can edit.
2. Click the blue **DOI** floating button inside the document to open the
   **Google Docs Companion** widget.
3. Paste a DOI — for example `10.1038/s41586-020-2649-2` — and press the button.
4. The extension fetches the metadata from Crossref, opens **Tools →
   Citations**, and fills the _Add citation source_ form.
5. Review the fields and press **Add citation source** to save it.

The source is now in your document's citation list, ready to insert as an
in-text citation or bibliography entry.

## What gets filled

- Source type (journal article, book, book section, newspaper article)
- Contributors — first/middle/last names, or corporation/organisation authors
- Title, publisher, journal, volume, issue, pages, year — and the DOI (dedicated
  field in APA/Chicago, _Standard number_ plus the `doi.org` URL in MLA)
