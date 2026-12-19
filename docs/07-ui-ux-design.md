# 07 — UI/UX design

## Surfaces

### In-document panel

Small, quiet card anchored in the document corner. Single input + submit.
States: idle → resolving → filling → done/error. Never blocks typing in the
document; collapsible.

### Toolbar popup

Same input for users who prefer the browser action. Mirrors panel behaviour.

### Error display

Failures are short sentences: "DOI not found on Crossref", "Couldn't reach
api.crossref.org — retry", "The citations form didn't open". No stack traces,
no silent no-ops.

## Interaction rules

- The extension never presses _Add citation source_ — the form is left in
  review state with the enabled save button visible.
- All filled fields remain user-editable.
- One fill at a time per document; starting a new fill while one runs is a
  no-op with a status note.

## Branding

- Logo: 420×420 rounded square — Google Docs blue gradient
  (`#1a73e8` → `#1557b0`) with a white `PiQuotes` (Phosphor) glyph.
- Palette on dark terminal demos: `#0b0b0b` bg, `#141414` window, `#ff8a5c`
  prompt, `#7dd3a8` success, `#1a73e8` accent.
- Canonical sources in `assets/branding/svg/`; PNG/favicon output is
  generated, never hand-edited.

## Accessibility

- Panel input labelled and keyboard-focusable.
- No reliance on colour alone for status — text accompanies state.
