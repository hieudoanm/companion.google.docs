# 12 — Operations

## Monitoring

- No telemetry by design. Health signals are user reports plus manual live
  validation against Google Docs.
- Google updates its Docs UI frequently; selector drift is the primary
  operational risk. When filling breaks, inspect
  `packages/extensions/browsers/typescript/src/features/google-docs/` selectors
  first.

## Security

- Permissions minimal by design: `docs.google.com`, `api.crossref.org`,
  `storage`.
- The only outbound call is the Crossref lookup containing the DOI itself —
  no document content ever leaves the browser.
- Content scripts must stay free of remote code, dynamic `eval`, and
  third-party scripts.
- Never commit secrets; the extension has no API keys at all.

## Privacy

- No accounts, analytics, or logging off-device.
- `storage.sync` holds only the last-used citation style.

## Rollback

- Extension: users reload an earlier unpacked build; release assets are
  immutable per tag.
- Landing: GitHub Pages serves the last deployed `out/`; redeploy an earlier
  commit to roll back.

## Incident response for UI drift

1. Reproduce with headless Chrome/CDP against an editable test doc.
2. Update selectors in `automation.ts`/`dom.ts`/`fields.ts`.
3. Extend the jsdom GM3 fixture so the drift is covered by unit tests.
4. Re-validate live in all three citation styles before release.
