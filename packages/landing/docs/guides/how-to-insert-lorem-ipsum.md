---
title: How to insert lorem ipsum
order: 5
---

# How to insert lorem ipsum

The extension generates classic lorem ipsum placeholder text and types it into
the document at the current cursor position — handy for layout mockups,
templates, and typography checks.

## Step by step

1. Click into the Google Doc where the placeholder text should appear.
2. Open the in-page **Google Docs Companion** panel (the blue DOI button in the
   corner) or the browser-action popup.
3. Pick an amount and unit — **paragraphs**, **sentences**, or **words** (1–50).
4. Keep **Start with “Lorem ipsum…”** checked for the canonical opening, or
   uncheck it to start anywhere in the vocabulary.
5. Press **Insert at cursor**. The text is typed into the document as if you had
   typed it — undo with Ctrl+Z / Cmd+Z like any other edit.

## How the insertion works

Google Docs renders on a canvas and captures typing through a hidden input
surface (an iframe internal to the editor). The extension focuses that surface
and inserts the generated text line by line, translating blank lines into
paragraph breaks — the same mechanism text-expander extensions use. The
insertion is a real document edit: it autosaves, appears in version history, and
syncs to collaborators.

If the browser blocks programmatic insertion, the extension copies the generated
text to the clipboard instead and tells you to paste it manually with Ctrl+V /
Cmd+V.

## Limits

- Amounts are clamped to 1–50 units; a “words” generation ends at the exact
  requested count.
- The click that presses **Insert at cursor** does not move the document cursor
  — the text still lands where the document selection was.
- Insertion targets the main document body; text inside tables, headers, or
  footnotes follows whatever the editor's own selection behavior allows.
