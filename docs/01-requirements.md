# 01 — Requirements

## Functional requirements

| ID  | Requirement                                                      | Priority |
| --- | ---------------------------------------------------------------- | -------- |
| F1  | Parse DOIs in bare, `doi:`, and `doi.org`/`dx.doi.org` URL forms | P0       |
| F2  | Fetch work metadata from `api.crossref.org/works/{doi}`          | P0       |
| F3  | Normalise Crossref types to Google Docs source types             | P0       |
| F4  | Open the citations sidebar and select MLA/APA/Chicago style      | P0       |
| F5  | Fill contributors incl. corporation/organisation rows            | P0       |
| F6  | Fill all metadata fields, adapting to each style's form variant  | P0       |
| F7  | Never press the final _Add citation source_ button               | P0       |
| F8  | Surface errors (unresolvable DOI, missing form) to the user      | P0       |
| F9  | Remember the last-used citation style                            | P1       |
| F10 | Dual MV2/MV3 builds from one TypeScript codebase                 | P0       |

## Non-functional requirements

| ID  | Requirement                                                            |
| --- | ---------------------------------------------------------------------- |
| NF1 | Runs only on `docs.google.com`; single network host `api.crossref.org` |
| NF2 | No analytics, telemetry, accounts, or remote code                      |
| NF3 | One Crossref request per user action — no bulk lookups                 |
| NF4 | Filling is idempotent: re-running does not duplicate contributor rows  |
| NF5 | Content script stays cheap and silent in production                    |
| NF6 | The user reviews and saves — automation never completes the citation   |
