# 05 — Data model

## DOI input

```text
Input shapes          Normalised form
10.1038/abc           → 10.1038/abc
doi:10.1038/abc       → 10.1038/abc
https://doi.org/10.1038/abc  → 10.1038/abc
http://dx.doi.org/10.1038/abc → 10.1038/abc
```

Trailing `.` `,` `;` `)` `]` are stripped (reference-list copy artefacts).

## Crossref work (subset consumed)

| Field                       | Type       | Use                           |
| --------------------------- | ---------- | ----------------------------- |
| `type`                      | string     | source-type mapping           |
| `title[0]`                  | string     | title (HTML entities decoded) |
| `container-title[0]`        | string     | journal/publisher title       |
| `author[]`                  | array      | contributors                  |
| `author[].given/family`     | string     | person contributor            |
| `author[].name`             | string     | corporation contributor       |
| `publisher`                 | string     | publisher                     |
| `volume` / `issue` / `page` | string     | journal fields                |
| `issued.date-parts`         | number[][] | year/month/day                |
| `DOI`                       | string     | canonical DOI                 |

## Citation model (internal)

```ts
interface CitationModel {
  sourceType: 'journal' | 'book' | 'book-section' | 'newspaper';
  contributors: Array<
    | { kind: 'person'; first?: string; middle?: string; surname: string }
    | { kind: 'corporation'; name: string }
  >;
  title: string;
  containerTitle?: string;
  publisher?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  year?: number;
  month?: number;
  day?: number;
  doi: string; // bare form, no resolver prefix
  url: string; // https://doi.org/<doi>
}
```

## Source-type mapping

| Crossref `type`                          | `sourceType`       |
| ---------------------------------------- | ------------------ |
| `journal-article`, `proceedings-article` | journal            |
| `book`, `monograph`, `reference-book`    | book               |
| `book-chapter`, `book-section`           | book-section       |
| `newspaper-article`                      | newspaper          |
| everything else                          | journal (fallback) |
