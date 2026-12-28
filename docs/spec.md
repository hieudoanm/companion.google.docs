# Spec — cite a DOI in the Google Docs citations tool

## Problem

Google Docs' built-in citations tool (Tools → Citations) requires typing every
field by hand: each contributor's name parts, title, journal, volume, issue,
pages, dates. For DOI-identified works this data already exists in Crossref —
retyping it is slow and error-prone.

## Behaviour

- A content script runs on `docs.google.com` documents at `document_idle` and
  mounts a small floating companion widget containing the DOI and lorem
  ipsum controls.
- The user pastes a DOI in any shape — bare `10.xxxx/yyy`, `doi:` prefixed, or
  a `doi.org`/`dx.doi.org` URL — and submits.
- The background worker parses and normalises the DOI, fetches
  `https://api.crossref.org/works/{doi}`, and normalises the work record into
  a citation model (source type, contributors, titles, journal fields, dates).
- The content script opens the citations sidebar, selects the citation style
  (MLA/APA/Chicago), picks the source type and _Website_ access, adds one row
  per contributor (persons get first/middle/last; corporations use the
  corporation/organisation checkbox), fills every metadata field, and waits
  for the save button to become enabled.
- The user reviews the form and presses _Add citation source_ — the extension
  never clicks the final submit.

## Style-specific forms

- **APA / Chicago** — the form exposes a dedicated **DOI** field plus
  published day/month/season inputs.
- **MLA** — no DOI field exists; the DOI goes into **Standard number** and the
  `https://doi.org/<doi>` resolver into **URL**. Website title is optional.

## Non-goals

- No automatic submission of the citation form.
- No bibliography formatting of our own — all citation rendering stays with
  Google Docs.
- No bulk reference import, no reference-manager sync (Zotero/Mendeley).
- No data collection: the only network call is the Crossref lookup.

## Surfaces

- MV3 (`typescript/dist/v3`): Chrome, Edge, Chromium — service-worker background.
- MV2 (`typescript/dist/v2`): Firefox — event-page background.
