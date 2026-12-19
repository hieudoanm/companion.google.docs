# Google Docs Companion — release notes

## Browser extension

**DOI in, citation out** — paste a DOI or `doi.org` link and the extension
fills Google Docs' built-in Tools → Citations form with metadata from the
public Crossref API.

- Accepts bare DOIs, `doi:` prefixes, and `https://doi.org/…` links.
- Fills contributors (including corporation/organisation authors), title,
  journal, publisher, volume, issue, pages, and dates.
- Adapts to MLA, APA, and Chicago form variants — dedicated DOI field in
  APA/Chicago, Standard number + `doi.org` URL in MLA.
- Generates lorem ipsum placeholder text (paragraphs, sentences, or words)
  and inserts it at the document cursor, with a clipboard fallback.
- Runs only on `docs.google.com`; the only network call is the Crossref
  lookup. No analytics, no accounts, no remote code.

### Downloads

| Browser          | File                              |
| ---------------- | --------------------------------- |
| Chrome / Edge    | `google-docs-companion-v3.zip`    |
| Firefox          | `google-docs-companion-v2.xpi`    |
| Legacy (MV2)     | `google-docs-companion-v2.zip`    |
| Chrome Web Store | `google-docs-companion-v3.crx`    |
| Safari (macOS)   | `google-docs-companion-safari.zip` |

Or install straight from the repo:

```bash
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.google.docs/master/scripts/install.sh | bash
```

### Install

- **Chrome/Edge/Brave** — unzip `google-docs-companion-v3.zip`, open
  `chrome://extensions`, enable Developer mode, and _Load unpacked_.
- **Firefox** — open `about:debugging` → _This Firefox_ → _Load Temporary
  Add-on_ → pick `google-docs-companion-v2.xpi`.
- **Safari** — unzip `google-docs-companion-safari.zip`, move
  `Google Docs Companion.app` to `/Applications`, open it once, then enable
  the extension in Safari → Settings → Extensions. Requires macOS 13+; the
  app is ad-hoc signed, so right-click → Open the first time.

### Links

- [Landing site & docs](https://hieudoanm.github.io/companion.google.docs/)
- [Source](https://github.com/hieudoanm/companion.google.docs/tree/master/packages/extensions/browsers)
