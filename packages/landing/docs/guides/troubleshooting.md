---
title: Troubleshooting
order: 6
---

# Troubleshooting

## The panel doesn't appear in my document

- Confirm the extension is enabled for `docs.google.com` and the tab has been
  reloaded since installation.
- Chromium: check `chrome://extensions` for errors on the extension card.

## "DOI not found" or a Crossref error

- Check the DOI string — a trailing period or bracket copied from a reference
  list breaks resolution. Paste only the DOI itself.
- Very recent papers and some books are not registered with Crossref. Try the
  publisher page; if no `doi.org` resolution exists, the extension cannot
  either.
- The Crossref API is occasionally slow; wait a few seconds and retry.

## The sidebar opens but fields are missing or empty

- Google Docs renders slightly different forms per citation style. The extension
  covers the MLA/APA/Chicago variants — switch the style in the sidebar and
  retry.
- Google updates its UI frequently. If the form layout changed, file an issue
  with the citation style and a screenshot — the automation selectors live in
  `packages/extensions/browsers/typescript/src/features/google-docs/`.
- Some Crossref records genuinely lack fields (no page numbers, no issue); the
  extension can only fill what Crossref returns.

## Contributors look wrong

- Crossref occasionally lists authors with only a family name or in inverted
  order. The extension copies what the API returns — fix the row in the form
  before saving.

## Nothing happens after pressing the button

Open the browser console on the document tab. The extension logs prefixed with
`google-docs-companion` — include that output in a bug report.
