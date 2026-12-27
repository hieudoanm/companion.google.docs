# 06 — API specification

## Crossref REST API

```
GET https://api.crossref.org/works/{doi}
```

- Public, no key. One request per user action.
- `200` → `message` contains the work record (see `05-data-model.md`).
- `404` → surfaced as "DOI not found".
- Network/5xx → surfaced as a transient error; the user may retry.

Etiquette: requests are infrequent and user-initiated; the extension does not
bulk-harvest.

## WebExtension APIs

| API                   | Use                                                |
| --------------------- | -------------------------------------------------- |
| `runtime.sendMessage` | floating widget → background: resolve DOI metadata |

## Message contract

```ts
// content script floating widget → background
{ type: 'google-docs-companion:fetch-doi', input: string }

// background → content script
{ ok: true, source: CitationSource }
{ ok: false, error: string }
```

After the metadata response returns, the same content-script context automates
the citations sidebar locally and reports progress in the floating widget.

## Host permissions

- `docs.google.com` — content-script injection.
- `api.crossref.org` — metadata lookup.
