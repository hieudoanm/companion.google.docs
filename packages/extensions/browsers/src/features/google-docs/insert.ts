/**
 * Insertion of plain text into the Google Docs editor.
 *
 * Google Docs renders on a canvas and captures typing through a hidden
 * iframe (`.docs-texteventtarget-iframe`) whose document holds a
 * contenteditable body. Direct DOM edits do not reach the document model,
 * but text inserted into that capture surface does — this is the same
 * mechanism text-expansion extensions use. Newlines in the inserted text
 * become paragraph breaks.
 */

export type InsertOutcome = { ok: true } | { ok: false; error: string };

const textEventTargetDocument = (): Document | null => {
  const iframe = document.querySelector<HTMLIFrameElement>(
    'iframe.docs-texteventtarget-iframe'
  );
  return iframe?.contentDocument ?? null;
};

const editableTarget = (doc: Document): HTMLElement | null => {
  const explicit = doc.querySelector<HTMLElement>('[contenteditable="true"]');
  if (explicit) {
    return explicit;
  }
  return doc.body instanceof HTMLElement ? doc.body : null;
};

/**
 * Insert `text` at the document's current cursor position. Returns whether
 * the insertion was accepted by the editor's input surface.
 */
export const insertTextIntoGoogleDocs = (text: string): InsertOutcome => {
  if (!text) {
    return { ok: false, error: 'Nothing to insert.' };
  }
  const targetDocument = textEventTargetDocument();
  if (!targetDocument) {
    return {
      ok: false,
      error:
        'Could not find the Google Docs editor surface. Click into the document once, then try again.',
    };
  }
  const target = editableTarget(targetDocument);
  if (!target) {
    return { ok: false, error: 'The Google Docs editor is not editable.' };
  }
  try {
    target.focus();
    // Editors commonly drop raw newlines passed to insertText, so insert
    // line-by-line and use insertParagraph for each line break. Blank lines
    // are empty segments that contribute only their paragraph break.
    const lines = text.split('\n');
    for (const [index, line] of lines.entries()) {
      if (index > 0) {
        const broken = targetDocument.execCommand('insertParagraph', false);
        if (!broken) {
          return {
            ok: false,
            error:
              'The editor rejected the insertion. Click into the document and try again.',
          };
        }
      }
      if (line) {
        const inserted = targetDocument.execCommand('insertText', false, line);
        if (!inserted) {
          return {
            ok: false,
            error:
              'The editor rejected the insertion. Click into the document and try again.',
          };
        }
      }
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'The browser blocked programmatic text insertion.',
    };
  }
};

/** Best-effort clipboard copy used as a manual-paste fallback. */
export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const scratch = document.createElement('textarea');
      scratch.value = text;
      scratch.style.position = 'fixed';
      scratch.style.opacity = '0';
      document.body.appendChild(scratch);
      scratch.select();
      const copied = document.execCommand('copy');
      scratch.remove();
      return copied;
    } catch {
      return false;
    }
  }
};
