---
title: The Crossref API
order: 7
---

# The Crossref API

[Crossref](https://www.crossref.org/) is the DOI registration agency behind most
scholarly publishing. Its public REST API requires no key:

```text
GET https://api.crossref.org/works/10.1038/s41586-020-2649-2
```

returns a JSON `message` with the work's title, container title, authors,
publisher, volume, issue, pages, and publication dates.

## What the extension uses

| Crossref field                 | Used for                              |
| ------------------------------ | ------------------------------------- |
| `title` / `container-title`    | work title, journal/publisher         |
| `author[]` (given/family/name) | contributors — person or corporation  |
| `publisher`                    | publisher field                       |
| `volume`, `issue`, `page`      | journal fields                        |
| `issued` / `published-*`       | year, month, day                      |
| `DOI`                          | DOI / Standard number + `doi.org` URL |
| `type`                         | Google Docs source type mapping       |

## Etiquette

- One request per user action — no bulk lookups, no caching beyond the current
  fill.
- Crossref asks API users to identify themselves; the extension sends a
  descriptive `User-Agent`-style query parameter rather than hitting the API
  anonymously at scale.
- Metadata quality varies by publisher. Crossref is a registry of whatever
  publishers deposit — the extension faithfully copies what it gets, and the
  user reviews before saving.
