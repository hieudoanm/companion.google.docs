# 03 — User stories

## US1 — Cite a journal article

**As a** student writing a paper in Google Docs,
**I want** to paste a DOI and get the citation form pre-filled,
**so that** I don't retype authors, journal, volume, and pages.

Acceptance:

- Given an editable doc, when I submit `10.1038/s41586-020-2649-2`, then the
  citations sidebar opens in _Add citation source_ with Journal article
  selected and all available fields filled.
- The save button is enabled; pressing it is my action.

## US2 — Cite in a specific style

**As a** researcher required to use APA,
**I want** the extension to select my style in the sidebar,
**so that** the citation is stored in the right format.

Acceptance:

- The style dropdown shows the chosen style before filling begins.
- In APA/Chicago the DOI appears in the dedicated DOI field; in MLA it appears
  as Standard number with a `doi.org` URL.

## US3 — Corporate author

**As a** user citing a WHO or World Bank report,
**I want** organisation authors entered correctly,
**so that** the citation doesn't invent a person name.

Acceptance: corporate contributors use the corporation/organisation checkbox
and the organisation-name field.

## US4 — Bad input

**As a** user who pastes a malformed or unregistered DOI,
**I want** a clear error,
**so that** I know nothing was added.

Acceptance: the floating widget shows the failure; the citations sidebar is not
left half-filled.

## US5 — Install

**As a** new user,
**I want** a one-command install,
**so that** I can try the extension without a build toolchain.

Acceptance: `scripts/install.sh` downloads and unpacks the release artifact
and prints exact browser steps.
