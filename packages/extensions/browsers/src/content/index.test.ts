import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
  type Mock,
} from 'vitest';
import type { CitationSource } from '../shared/types';

const addCitationToGoogleDocs = vi.fn();

vi.mock('../features/google-docs/automation', () => ({
  addCitationToGoogleDocs: (...args: unknown[]) =>
    addCitationToGoogleDocs(...args),
}));

const insertTextIntoGoogleDocs = vi.fn();
const copyToClipboard = vi.fn();

vi.mock('../features/google-docs/insert', () => ({
  insertTextIntoGoogleDocs: (...args: unknown[]) =>
    insertTextIntoGoogleDocs(...args),
  copyToClipboard: (...args: unknown[]) => copyToClipboard(...args),
}));

const source: CitationSource = {
  doi: '10.1000/xyz',
  title: 'Content article',
  authors: [{ given: 'Ada', family: 'Lovelace' }],
  containerTitle: 'Nature',
  year: '2024',
  volume: '12',
  crossrefType: 'journal-article',
  sourceType: 'Journal article',
  accessedBy: 'Website',
};

type Listener = (
  message: unknown,
  sender: unknown,
  sendResponse: (response: unknown) => void
) => boolean;

let listener: Listener;
let runtimeSend: Mock<
  (message: unknown, callback: (response: unknown) => void) => void
>;

const importContent = async (): Promise<void> => {
  vi.resetModules();
  await import('./index');
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const host = (): HTMLElement =>
  document.getElementById('google-docs-companion-host') as HTMLElement;

const shadow = (): ShadowRoot => host().shadowRoot as ShadowRoot;

const ui = () => {
  const root = shadow();
  return {
    launcher: root.querySelector('.launcher') as HTMLButtonElement,
    panel: root.querySelector('.panel') as HTMLElement,
    close: root.querySelector('.close') as HTMLButtonElement,
    form: root.querySelector('form') as HTMLFormElement,
    input: root.querySelector('.doi') as HTMLInputElement,
    style: root.querySelector('.style') as HTMLSelectElement,
    review: root.querySelector('.review') as HTMLInputElement,
    fetchButton: root.querySelector('.fetch') as HTMLButtonElement,
    addButton: root.querySelector('.add') as HTMLButtonElement,
    preview: root.querySelector('.preview') as HTMLElement,
    previewTitle: root.querySelector('.preview-title') as HTMLElement,
    previewAuthors: root.querySelector('.preview-authors') as HTMLElement,
    previewMetadata: root.querySelector('.preview-metadata') as HTMLElement,
    loremCount: root.querySelector('.lorem-count') as HTMLInputElement,
    loremUnit: root.querySelector('.lorem-unit') as HTMLSelectElement,
    loremClassic: root.querySelector('.lorem-classic') as HTMLInputElement,
    loremInsert: root.querySelector('.lorem-insert') as HTMLButtonElement,
    status: root.querySelector('.status') as HTMLElement,
  };
};

beforeEach(() => {
  addCitationToGoogleDocs.mockReset();
  insertTextIntoGoogleDocs.mockReset();
  copyToClipboard.mockReset();
  runtimeSend =
    vi.fn<(message: unknown, callback: (response: unknown) => void) => void>();
  vi.stubGlobal('chrome', {
    runtime: {
      sendMessage: (message: unknown, callback: (r: unknown) => void) =>
        runtimeSend(message, callback),
      lastError: undefined,
      onMessage: {
        addListener: vi.fn((candidate: Listener) => {
          listener = candidate;
        }),
      },
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('content panel lifecycle', () => {
  it('mounts exactly one host element with a shadow root', async () => {
    await importContent();
    expect(host()).not.toBeNull();
    expect(shadow().querySelector('.launcher')).not.toBeNull();
    expect(
      document.querySelectorAll('#google-docs-companion-host')
    ).toHaveLength(1);
  });

  it('opens the panel from the launcher and closes it again', async () => {
    await importContent();
    const { launcher, panel, close } = ui();
    expect(panel.hidden).toBe(true);
    launcher.click();
    expect(panel.hidden).toBe(false);
    expect(launcher.hidden).toBe(true);
    close.click();
    expect(panel.hidden).toBe(true);
    expect(launcher.hidden).toBe(false);
  });
});

describe('content lookup flow', () => {
  it('fetches metadata and renders the preview', async () => {
    runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, source })
    );
    await importContent();
    const { form, input, preview, previewTitle, previewAuthors, status } = ui();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(preview.hidden).toBe(false));
    expect(previewTitle.textContent).toBe('Content article');
    expect(previewAuthors.textContent).toBe('Ada Lovelace');
    expect(status.textContent).toContain('Metadata ready');
    expect(ui().addButton.disabled).toBe(false);
  });

  it('falls back to doi metadata text when the summary is empty', async () => {
    runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({
          ok: true,
          source: {
            ...source,
            containerTitle: undefined,
            year: undefined,
            volume: undefined,
          },
        })
    );
    await importContent();
    const { form, input } = ui();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(ui().preview.hidden).toBe(false));
    expect(ui().previewMetadata.textContent).toBe(
      'Journal article · 10.1000/xyz'
    );
  });

  it('shows lookup errors and hides the preview', async () => {
    runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: false, error: 'Crossref could not find DOI.' })
    );
    await importContent();
    const { form, input, preview, status } = ui();
    input.value = '10.1000/bad';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() =>
      expect(status.textContent).toBe('Crossref could not find DOI.')
    );
    expect(preview.hidden).toBe(true);
    expect(status.classList.contains('error')).toBe(true);
  });

  it('handles a throwing message channel', async () => {
    runtimeSend.mockImplementation(() => {
      throw new Error('worker dead');
    });
    await importContent();
    const { form, input, status } = ui();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(status.textContent).toBe('worker dead'));
  });

  it('resets state when the input changes', async () => {
    runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, source })
    );
    await importContent();
    const { form, input, preview } = ui();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(preview.hidden).toBe(false));
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(preview.hidden).toBe(true);
    expect(ui().addButton.disabled).toBe(true);
  });
});

describe('content add-citation flow', () => {
  const fetchFirst = async (): Promise<void> => {
    runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, source })
    );
    await importContent();
    const { form, input } = ui();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(ui().addButton.disabled).toBe(false));
  };

  it('runs the automation and reports success', async () => {
    addCitationToGoogleDocs.mockResolvedValue({
      message: 'Citation source added.',
      warnings: [],
    });
    await fetchFirst();
    ui().addButton.click();
    await vi.waitFor(() =>
      expect(ui().status.textContent).toContain('Citation source added.')
    );
    expect(addCitationToGoogleDocs).toHaveBeenCalledWith(
      source,
      expect.objectContaining({ style: 'current', reviewBeforeSave: false })
    );
    expect(ui().status.classList.contains('success')).toBe(true);
  });

  it('appends warnings to the success message', async () => {
    addCitationToGoogleDocs.mockResolvedValue({
      message: 'Review the form.',
      warnings: ['The DOI field was not found.'],
    });
    await fetchFirst();
    ui().addButton.click();
    await vi.waitFor(() =>
      expect(ui().status.textContent).toContain('Warnings:')
    );
    expect(ui().status.textContent).toContain('The DOI field was not found.');
  });

  it('reports automation failures but keeps the metadata visible', async () => {
    addCitationToGoogleDocs.mockRejectedValue(
      new Error('The citations sidebar did not open.')
    );
    await fetchFirst();
    ui().addButton.click();
    await vi.waitFor(() =>
      expect(ui().status.textContent).toContain(
        'The citations sidebar did not open.'
      )
    );
    expect(ui().status.textContent).toContain('manual entry');
    expect(ui().status.classList.contains('error')).toBe(true);
  });

  it('handles non-Error automation failures', async () => {
    addCitationToGoogleDocs.mockRejectedValue('string failure');
    await fetchFirst();
    ui().addButton.click();
    await vi.waitFor(() =>
      expect(ui().status.textContent).toContain(
        'Could not automate the Google Docs citations tool.'
      )
    );
  });

  it('does nothing without a fetched source', async () => {
    await importContent();
    ui().addButton.click();
    expect(addCitationToGoogleDocs).not.toHaveBeenCalled();
  });
});

describe('content runtime message listener', () => {
  it('ignores unrelated messages', async () => {
    await importContent();
    const sendResponse = vi.fn();
    expect(listener({ type: 'other' }, null, sendResponse)).toBe(false);
  });

  const citationMessage = () => ({
    type: 'google-docs-companion:add-citation',
    source,
    style: 'APA',
    reviewBeforeSave: true,
  });

  it('fills the panel and starts the automation', async () => {
    addCitationToGoogleDocs.mockResolvedValue({
      message: 'Citation source added.',
      warnings: [],
    });
    await importContent();
    const sendResponse = vi.fn();
    expect(listener(citationMessage(), null, sendResponse)).toBe(true);
    await vi.waitFor(() => expect(sendResponse).toHaveBeenCalled());
    expect(sendResponse).toHaveBeenCalledWith({
      ok: true,
      message: 'Citation source added.',
    });
    expect(ui().panel.hidden).toBe(false);
    expect(ui().input.value).toBe('10.1000/xyz');
    expect(ui().style.value).toBe('APA');
    expect(ui().review.checked).toBe(true);
    expect(ui().preview.hidden).toBe(false);
    expect(addCitationToGoogleDocs).toHaveBeenCalledWith(
      source,
      expect.objectContaining({ style: 'APA', reviewBeforeSave: true })
    );
  });

  it('responds with the automation error', async () => {
    addCitationToGoogleDocs.mockRejectedValue(new Error('no form'));
    await importContent();
    const sendResponse = vi.fn();
    listener(citationMessage(), null, sendResponse);
    await vi.waitFor(() => expect(sendResponse).toHaveBeenCalled());
    expect(sendResponse).toHaveBeenCalledWith({
      ok: false,
      error: 'no form',
    });
  });

  it('rejects concurrent fills', async () => {
    let resolveFirst: ((value: unknown) => void) | undefined;
    addCitationToGoogleDocs.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFirst = resolve;
        })
    );
    await importContent();
    const first = vi.fn();
    listener(citationMessage(), null, first);
    await vi.waitFor(() =>
      expect(addCitationToGoogleDocs).toHaveBeenCalledTimes(1)
    );
    const second = vi.fn();
    listener(citationMessage(), null, second);
    await vi.waitFor(() => expect(second).toHaveBeenCalled());
    expect(second).toHaveBeenCalledWith({
      ok: false,
      error: 'A citation is already being added. Wait for it to finish.',
    });
    resolveFirst?.({ message: 'done', warnings: [] });
    await vi.waitFor(() => expect(first).toHaveBeenCalled());
  });
});

describe('content lorem ipsum panel', () => {
  it('renders the lorem controls with defaults', async () => {
    await importContent();
    const { loremCount, loremUnit, loremClassic, loremInsert } = ui();
    expect(loremCount.value).toBe('3');
    expect(loremUnit.value).toBe('paragraphs');
    expect(loremClassic.checked).toBe(true);
    expect(loremInsert.textContent).toContain('Insert at cursor');
  });

  it('inserts generated lorem ipsum at the cursor', async () => {
    insertTextIntoGoogleDocs.mockReturnValue({ ok: true });
    await importContent();
    const { loremInsert, loremUnit, loremCount, status } = ui();
    loremCount.value = '10';
    loremUnit.value = 'words';
    loremInsert.click();
    await vi.waitFor(() =>
      expect(status.textContent).toContain('Inserted 10 words of lorem ipsum')
    );
    expect(insertTextIntoGoogleDocs).toHaveBeenCalledTimes(1);
    const inserted = insertTextIntoGoogleDocs.mock.calls[0]?.[0] as string;
    expect(inserted.split(/\s+/)).toHaveLength(10);
    expect(inserted.startsWith('Lorem ipsum dolor sit amet')).toBe(true);
    expect(status.classList.contains('success')).toBe(true);
  });

  it('copies to the clipboard when direct insertion fails', async () => {
    insertTextIntoGoogleDocs.mockReturnValue({
      ok: false,
      error: 'The editor rejected the insertion.',
    });
    copyToClipboard.mockResolvedValue(true);
    await importContent();
    const { loremInsert, status } = ui();
    loremInsert.click();
    await vi.waitFor(() => expect(status.textContent).toContain('clipboard'));
    expect(status.textContent).toContain('rejected');
    expect(copyToClipboard).toHaveBeenCalledTimes(1);
    expect(status.classList.contains('error')).toBe(true);
  });

  it('reports the plain error when clipboard copy also fails', async () => {
    insertTextIntoGoogleDocs.mockReturnValue({
      ok: false,
      error: 'No editor surface.',
    });
    copyToClipboard.mockResolvedValue(false);
    await importContent();
    ui().loremInsert.click();
    await vi.waitFor(() =>
      expect(ui().status.textContent).toBe('No editor surface.')
    );
  });

  it('separates paragraphs with blank lines for paragraph units', async () => {
    insertTextIntoGoogleDocs.mockReturnValue({ ok: true });
    await importContent();
    const { loremInsert, loremCount, loremUnit } = ui();
    loremCount.value = '2';
    loremUnit.value = 'paragraphs';
    loremInsert.click();
    await vi.waitFor(() => expect(insertTextIntoGoogleDocs).toHaveBeenCalled());
    const inserted = insertTextIntoGoogleDocs.mock.calls[0]?.[0] as string;
    expect(inserted.split('\n\n')).toHaveLength(2);
  });
});

describe('content insert-lorem message', () => {
  const loremMessage = () => ({
    type: 'google-docs-companion:insert-lorem',
    unit: 'sentences',
    count: 5,
    startWithLorem: false,
  });

  it('handles insert-lorem messages and responds with the result', async () => {
    insertTextIntoGoogleDocs.mockReturnValue({ ok: true });
    await importContent();
    const sendResponse = vi.fn();
    expect(listener(loremMessage(), null, sendResponse)).toBe(true);
    await vi.waitFor(() => expect(sendResponse).toHaveBeenCalled());
    expect(sendResponse).toHaveBeenCalledWith({
      ok: true,
      message: 'Inserted 5 sentences of lorem ipsum at the cursor.',
    });
    const inserted = insertTextIntoGoogleDocs.mock.calls[0]?.[0] as string;
    const sentences = inserted.split('.').filter((s) => s.trim().length > 0);
    expect(sentences).toHaveLength(5);
    expect(inserted.startsWith('Lorem ipsum')).toBe(false);
  });

  it('responds with the insertion error', async () => {
    insertTextIntoGoogleDocs.mockReturnValue({
      ok: false,
      error: 'blocked',
    });
    copyToClipboard.mockResolvedValue(false);
    await importContent();
    const sendResponse = vi.fn();
    listener(loremMessage(), null, sendResponse);
    await vi.waitFor(() => expect(sendResponse).toHaveBeenCalled());
    expect(sendResponse).toHaveBeenCalledWith({ ok: false, error: 'blocked' });
  });

  it('rejects malformed lorem messages', async () => {
    await importContent();
    const sendResponse = vi.fn();
    expect(
      listener(
        { type: 'google-docs-companion:insert-lorem', unit: 'books', count: 3 },
        null,
        sendResponse
      )
    ).toBe(false);
    expect(
      listener(
        { type: 'google-docs-companion:insert-lorem', unit: 'words' },
        null,
        sendResponse
      )
    ).toBe(false);
  });
});
