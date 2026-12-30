# Google Docs Companion

Browser extensions for Google Docs: turn a DOI or DOI link into a source in the built-in **Tools → Citations** sidebar using metadata from the public [Crossref API](https://api.crossref.org/), and insert generated lorem ipsum placeholder text at the cursor.

## Screenshots

![Terminal install of the browser extension](assets/demo/png/terminal.png)

## Features

- Accepts bare DOIs, `doi:` prefixes, and `https://doi.org/…` links.
- Fetches title, contributors, container, publisher, date, volume, issue, pages, URL, and identifier metadata from Crossref.
- Maps common Crossref work types to Google Docs source types; journal and proceedings articles use **Journal article** accessed by **Website**.
- Opens and fills the current Google Docs citations UI, including:
  - MLA, APA, and Chicago Author-Date style selection;
  - multiple contributors;
  - corporation/organisation contributors;
  - style-specific DOI fields;
  - access dates and publication metadata.
- Generates lorem ipsum placeholder text — paragraphs, sentences, or words —
  and inserts it at the document cursor through the editor's own input
  surface, with a clipboard fallback when direct insertion is blocked.
- Offers all controls in a floating in-document widget.
- Can stop before saving so you can review the generated citation-source form.
- No analytics, telemetry, remote code, or backend service.

## Requirements

- Node.js 26.15.0 or newer
- pnpm 12 or newer
- GNU make

## Install from a release

```bash
curl -fsSL https://raw.githubusercontent.com/hieudoanm/companion.google.docs/master/scripts/install.sh | bash
```

The script downloads the latest release artifact, unpacks it, and prints the exact browser steps.

## Install locally

```bash
./scripts/install-local.sh --chrome
```

Then open `chrome://extensions` (or the equivalent page in Edge/Brave/Chromium), enable **Developer mode**, choose **Load unpacked**, and select the printed directory.

For Firefox:

```bash
./scripts/install-local.sh --firefox
```

Then open `about:debugging#/runtime/this-firefox` and load the printed `.xpi` as a temporary add-on. Permanent unsigned self-hosted installs are not accepted by release Firefox.

## Usage

1. Open a Google Doc.
2. Click the blue **DOI** floating button in the lower-right corner of the
   document to open **Google Docs Companion**.
3. Paste a DOI such as `10.1038/nature12373` or a DOI URL.
4. Click **Fetch metadata** and review the preview.
5. Optionally choose a citation style and enable **Review the form before saving**.
6. Click **Add citation**.

The extension opens **Tools → Citations**, starts a new citation source, fills the form, and either saves it or leaves it open for review. After the source is saved, use Google Docs' normal citation controls to insert in-text citations or a bibliography.

## Limitations

- Google does not provide a public API for adding citation sources. The extension automates the visible citations sidebar through accessibility labels and stable-ish DOM classes; Google UI changes can break it.
- Google Docs shows different fields for different citation styles. APA and Chicago expose a dedicated DOI field for journal articles accessed by website. MLA currently exposes **Standard number** instead; the extension places the DOI there when that field exists and always uses the DOI resolver URL in the URL field.
- Crossref metadata quality varies by publisher. Enable review mode before saving if correctness is important.
- The extension does not insert the in-text citation or bibliography entry into the document body; it adds the source to Google Docs' citation tool.

## Privacy and permissions

The extension only communicates with `api.crossref.org` for metadata lookup. It does not collect, store, or transmit browsing data. Host access to `docs.google.com` is required for the content script, floating widget, and citation-sidebar automation.
