---
title: How to cite a DOI
order: 4
---

# How to cite a DOI

## Accepted input shapes

All of these resolve to the same work:

```text
10.1038/s41586-020-2649-2
doi:10.1038/s41586-020-2649-2
https://doi.org/10.1038/s41586-020-2649-2
http://dx.doi.org/10.1038/s41586-020-2649-2
```

## Step by step

1. Open the Google Doc and place nothing — the extension works document-wide.
2. Paste the DOI into the extension panel and submit.
3. Wait a moment: the extension queries `api.crossref.org`, opens **Tools →
   Citations**, and starts filling the form.
4. Review the pre-filled fields. Crossref metadata is usually complete for
   journal articles; books sometimes need a manual publisher or edition fix.
5. Press **Add citation source**. The save button only enables when Google's
   required fields are present — the extension waits for it but never clicks it
   for you.

## Citation styles

The extension selects the style currently chosen in the sidebar and adapts to
each style's form:

| Style   | DOI field                                 | Notes                                 |
| ------- | ----------------------------------------- | ------------------------------------- |
| APA     | dedicated **DOI** field                   | also fills published day/month/season |
| Chicago | dedicated **DOI** field                   | same layout as APA                    |
| MLA     | **Standard number** field + `doi.org` URL | MLA's form has no dedicated DOI input |

## Source types

| Crossref type                            | Google Docs source type |
| ---------------------------------------- | ----------------------- |
| `journal-article`, `proceedings-article` | Journal article         |
| `book`, `monograph`, `reference-book`    | Book                    |
| `book-chapter`, `book-section`           | Book section            |
| `newspaper-article`                      | Newspaper article       |

Corporate authors are entered through the form's _corporation/organisation_
checkbox and field.
