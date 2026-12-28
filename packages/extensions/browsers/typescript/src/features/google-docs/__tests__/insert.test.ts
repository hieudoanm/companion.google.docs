import { afterEach, describe, expect, it, vi } from 'vitest';

import { copyToClipboard, insertTextIntoGoogleDocs } from '../insert';

const installEditorFrame = (options: {
  execCommand?: (command: string, ui: boolean, value: string) => boolean;
  withEditable?: boolean;
}): Document => {
  const exec = options.execCommand ?? vi.fn(() => true);
  const fakeDoc = {
    querySelector: (selector: string) => {
      if (selector !== '[contenteditable="true"]') {
        return null;
      }
      if (options.withEditable === false) {
        return null;
      }
      return {
        focus: vi.fn(),
      };
    },
    body: document.createElement('body'),
    execCommand: exec,
  } as unknown as Document;

  const iframe = document.createElement('iframe');
  iframe.className = 'docs-texteventtarget-iframe';
  Object.defineProperty(iframe, 'contentDocument', {
    configurable: true,
    value: fakeDoc,
  });
  document.body.appendChild(iframe);
  return fakeDoc;
};

afterEach(() => {
  document.body.innerHTML = '';
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('insertTextIntoGoogleDocs', () => {
  it('inserts text through the editor capture surface', () => {
    const exec = vi.fn(() => true);
    installEditorFrame({ execCommand: exec });
    const result = insertTextIntoGoogleDocs('lorem ipsum');
    expect(result).toEqual({ ok: true });
    expect(exec).toHaveBeenCalledWith('insertText', false, 'lorem ipsum');
  });

  it('inserts multi-line text segment-wise with paragraph breaks', () => {
    const exec = vi.fn(() => true);
    installEditorFrame({ execCommand: exec });
    const result = insertTextIntoGoogleDocs('one\n\ntwo');
    expect(result).toEqual({ ok: true });
    expect(exec.mock.calls).toEqual([
      ['insertText', false, 'one'],
      ['insertParagraph', false],
      ['insertParagraph', false],
      ['insertText', false, 'two'],
    ]);
  });

  it('rejects empty text', () => {
    installEditorFrame({});
    const result = insertTextIntoGoogleDocs('');
    expect(result.ok).toBe(false);
  });

  it('fails when the editor iframe is missing', () => {
    const result = insertTextIntoGoogleDocs('lorem');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('editor surface');
    }
  });

  it('falls back to the iframe body when no contenteditable exists', () => {
    const exec = vi.fn(() => true);
    installEditorFrame({ execCommand: exec, withEditable: false });
    const result = insertTextIntoGoogleDocs('lorem');
    expect(result).toEqual({ ok: true });
  });

  it('reports rejection when execCommand returns false', () => {
    installEditorFrame({ execCommand: vi.fn(() => false) });
    const result = insertTextIntoGoogleDocs('lorem');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('rejected');
    }
  });

  it('reports when execCommand throws', () => {
    installEditorFrame({
      execCommand: vi.fn(() => {
        throw new Error('blocked');
      }),
    });
    const result = insertTextIntoGoogleDocs('lorem');
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error).toContain('blocked');
    }
  });
});

describe('copyToClipboard', () => {
  it('uses the async clipboard API when available', async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    expect(await copyToClipboard('text')).toBe(true);
    expect(writeText).toHaveBeenCalledWith('text');
  });

  it('falls back to execCommand copy', async () => {
    vi.stubGlobal('navigator', {
      clipboard: {
        writeText: vi.fn(async () => {
          throw new Error('denied');
        }),
      },
    });
    const exec = vi.fn(() => true);
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: exec,
    });
    expect(await copyToClipboard('text')).toBe(true);
    expect(exec).toHaveBeenCalledWith('copy');
  });

  it('returns false when both paths fail', async () => {
    vi.stubGlobal('navigator', {
      clipboard: {
        writeText: vi.fn(async () => {
          throw new Error('denied');
        }),
      },
    });
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: vi.fn(() => {
        throw new Error('nope');
      }),
    });
    expect(await copyToClipboard('text')).toBe(false);
  });
});
