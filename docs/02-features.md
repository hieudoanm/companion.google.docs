# 02 — Features

## F1 — DOI input

The in-document panel and the toolbar popup accept a DOI in any common shape:
`10.1038/s41586-020-2649-2`, `doi:10.1038/…`, `https://doi.org/10.1038/…`.
Whitespace and trailing punctuation copied from reference lists are tolerated.

## F2 — Crossref resolution

The background worker fetches the public Crossref record. HTML entities in
titles are decoded; `proceedings-article` maps to Journal article; corporate
authors (`author[].name` without given/family) are detected.

## F3 — Sidebar automation

The content script drives Google Docs' own GM3/Wiz UI:

1. Opens Tools → Citations (sidebar container
   `.appsKixCitationsSidebarMainViewContainer`).
2. Selects the citation style and source type from the visible listbox/menu
   popups using pointer-like mouse events with viewport coordinates.
3. Adds contributor rows one at a time, scoping fields per row via
   `.appsKixCitationsSidebarFormViewFormContributorContainer`.
4. Fills text fields matched by label aliases — e.g. `['doi',
'standard number']` — so MLA and APA/Chicago form variants both work.
5. Waits for the full-width footer submit button to become enabled.

## F4 — Style-aware field mapping

| Field               | MLA                   | APA/Chicago |
| ------------------- | --------------------- | ----------- |
| DOI                 | Standard number + URL | DOI field   |
| Website title       | optional              | absent      |
| Accessed date       | present               | absent      |
| Published day/month | absent                | present     |

## F5 — User control

The extension fills but never submits. All fields remain editable before the
user saves.
