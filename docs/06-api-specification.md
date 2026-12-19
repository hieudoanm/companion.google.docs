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

| API                    | Use                                            |
| ---------------------- | ---------------------------------------------- |
| `runtime.sendMessage`  | popup/panel → background: resolve + fill a DOI |
| `tabs` (MV3 host perm) | background → content script delivery           |
| `storage.sync`         | last-used citation style                       |

## Message contract

```ts
// popup/panel → background
{ type: 'crossref:resolve', doi: string, style: 'mla' | 'apa' | 'chicago' }

// background → caller
{ ok: true,  citation: CitationModel }     // then content-script fill starts
{ ok: false, error: string }               // unresolvable DOI / network error
```

The background→content leg reuses the resolved `CitationModel`; the content
script returns fill progress/errors over the same channel.

## Host permissions

- `docs.google.com` — content-script injection.
- `api.crossref.org` — metadata lookup.
