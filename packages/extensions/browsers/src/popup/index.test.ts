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

const POPUP_HTML = `
  <form id="doiForm">
    <input id="doiInput" type="text" />
    <select id="styleInput">
      <option value="current">current</option>
      <option value="APA">APA</option>
    </select>
    <input id="reviewInput" type="checkbox" />
    <button id="fetchButton" type="submit">Fetch</button>
    <button id="addButton" type="button" disabled>Add</button>
  </form>
  <div id="preview">
    <strong id="previewTitle"></strong>
    <span id="previewAuthors"></span>
    <span id="previewMetadata"></span>
  </div>
  <input id="loremCount" type="number" value="3" />
  <select id="loremUnit">
    <option value="paragraphs">paragraphs</option>
    <option value="sentences">sentences</option>
    <option value="words">words</option>
  </select>
  <input id="loremClassic" type="checkbox" checked />
  <button id="loremInsert" type="button">Insert</button>
  <p id="status"></p>
`;

const source: CitationSource = {
  doi: '10.1000/xyz',
  title: 'Popup article',
  authors: [{ given: 'Ada', family: 'Lovelace' }],
  containerTitle: 'Journal',
  year: '2024',
  crossrefType: 'journal-article',
  sourceType: 'Journal article',
  accessedBy: 'Website',
};

interface ChromeSpies {
  runtimeSend: Mock<
    (message: unknown, callback: (response: unknown) => void) => void
  >;
  tabSend: Mock<
    (
      tabId: unknown,
      message: unknown,
      callback: (response: unknown) => void
    ) => void
  >;
  query: Mock<(q: unknown, callback: (tabs: unknown[]) => void) => void>;
}

let spies: ChromeSpies;

const installChrome = (): void => {
  spies = {
    runtimeSend:
      vi.fn<
        (message: unknown, callback: (response: unknown) => void) => void
      >(),
    tabSend:
      vi.fn<
        (
          tabId: unknown,
          message: unknown,
          callback: (response: unknown) => void
        ) => void
      >(),
    query: vi.fn<(q: unknown, callback: (tabs: unknown[]) => void) => void>(),
  };
  vi.stubGlobal('chrome', {
    runtime: {
      sendMessage: (message: unknown, callback: (r: unknown) => void) =>
        spies.runtimeSend(message, callback),
      lastError: undefined,
    },
    tabs: {
      sendMessage: (
        tabId: unknown,
        message: unknown,
        callback: (r: unknown) => void
      ) => spies.tabSend(tabId, message, callback),
      query: (q: unknown, callback: (tabs: unknown[]) => void) =>
        spies.query(q, callback),
    },
  });
};

const importPopup = async (): Promise<void> => {
  vi.resetModules();
  document.body.innerHTML = POPUP_HTML;
  await import('./index');
  // flush the initial refreshActiveTab() promise chain
  await new Promise((resolve) => setTimeout(resolve, 0));
};

const ids = () => ({
  form: document.getElementById('doiForm') as HTMLFormElement,
  input: document.getElementById('doiInput') as HTMLInputElement,
  fetchButton: document.getElementById('fetchButton') as HTMLButtonElement,
  addButton: document.getElementById('addButton') as HTMLButtonElement,
  preview: document.getElementById('preview') as HTMLElement,
  previewTitle: document.getElementById('previewTitle') as HTMLElement,
  previewAuthors: document.getElementById('previewAuthors') as HTMLElement,
  previewMetadata: document.getElementById('previewMetadata') as HTMLElement,
  status: document.getElementById('status') as HTMLElement,
  loremCount: document.getElementById('loremCount') as HTMLInputElement,
  loremUnit: document.getElementById('loremUnit') as HTMLSelectElement,
  loremClassic: document.getElementById('loremClassic') as HTMLInputElement,
  loremInsert: document.getElementById('loremInsert') as HTMLButtonElement,
});

const activeDocsTab = (): void => {
  spies.query.mockImplementation(
    (_q: unknown, callback: (tabs: unknown[]) => void) =>
      callback([{ id: 5, url: 'https://docs.google.com/document/d/abc/edit' }])
  );
};

beforeEach(() => {
  installChrome();
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('popup active-tab detection', () => {
  it('enables adding when the active tab is a Google Doc', async () => {
    activeDocsTab();
    await importPopup();
    expect(ids().status.textContent).not.toContain('Open a Google Doc');
  });

  it('warns when the active tab is not a Google Doc', async () => {
    spies.query.mockImplementation(
      (_q: unknown, callback: (tabs: unknown[]) => void) =>
        callback([{ id: 5, url: 'https://example.com' }])
    );
    await importPopup();
    expect(ids().status.textContent).toContain('Open a Google Doc');
    expect(ids().addButton.disabled).toBe(true);
  });

  it('survives tab query failures', async () => {
    spies.query.mockImplementation(() => {
      throw new Error('query exploded');
    });
    await importPopup();
    expect(ids().addButton.disabled).toBe(true);
  });
});

describe('popup fetch flow', () => {
  it('renders the preview on a successful fetch', async () => {
    activeDocsTab();
    spies.runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, source })
    );
    await importPopup();
    const { form, input, preview, previewTitle, previewAuthors, status } =
      ids();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() =>
      expect(preview.classList.contains('visible')).toBe(true)
    );
    expect(previewTitle.textContent).toBe('Popup article');
    expect(previewAuthors.textContent).toBe('Ada Lovelace');
    expect(status.textContent).toContain('Metadata ready');
    expect(ids().previewMetadata.textContent).toContain('Journal');
    expect(ids().addButton.disabled).toBe(false);
  });

  it('shows metadata fallback text when no container metadata exists', async () => {
    activeDocsTab();
    spies.runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({
          ok: true,
          source: { ...source, containerTitle: undefined, year: undefined },
        })
    );
    await importPopup();
    const { form, input } = ids();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() =>
      expect(ids().preview.classList.contains('visible')).toBe(true)
    );
    expect(ids().previewMetadata.textContent).toBe(
      'Journal article · 10.1000/xyz'
    );
  });

  it('reports a failed lookup', async () => {
    activeDocsTab();
    spies.runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: false, error: 'Crossref could not find DOI.' })
    );
    await importPopup();
    const { form, input, preview, status } = ids();
    input.value = '10.1000/bad';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() =>
      expect(status.textContent).toBe('Crossref could not find DOI.')
    );
    expect(preview.classList.contains('visible')).toBe(false);
    expect(status.classList.contains('error')).toBe(true);
    expect(ids().addButton.disabled).toBe(true);
  });

  it('handles a message-channel throw', async () => {
    activeDocsTab();
    spies.runtimeSend.mockImplementation(() => {
      throw new Error('disconnected');
    });
    await importPopup();
    const { form, input, status } = ids();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(status.textContent).toBe('disconnected'));
    expect(status.classList.contains('error')).toBe(true);
  });

  it('prompts to open the doc when metadata is ready on a non-doc tab', async () => {
    spies.query.mockImplementation(
      (_q: unknown, callback: (tabs: unknown[]) => void) =>
        callback([{ id: 5, url: 'https://example.com' }])
    );
    spies.runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, source })
    );
    await importPopup();
    const { form, input, status } = ids();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() =>
      expect(status.textContent).toContain('Open the target Google Doc')
    );
  });

  it('clears the preview when the input changes', async () => {
    activeDocsTab();
    spies.runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, source })
    );
    await importPopup();
    const { form, input, preview } = ids();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() =>
      expect(preview.classList.contains('visible')).toBe(true)
    );
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(preview.classList.contains('visible')).toBe(false);
    expect(ids().addButton.disabled).toBe(true);
  });
});

describe('popup lorem ipsum flow', () => {
  it('sends insert-lorem params to the docs tab', async () => {
    activeDocsTab();
    await importPopup();
    spies.tabSend.mockImplementation(
      (_t: unknown, _m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, message: 'Inserted 3 paragraphs of lorem ipsum.' })
    );
    ids().loremInsert.click();
    await vi.waitFor(() =>
      expect(ids().status.textContent).toContain('Inserted 3 paragraphs')
    );
    expect(spies.tabSend).toHaveBeenCalledWith(
      5,
      expect.objectContaining({
        type: 'google-docs-companion:insert-lorem',
        unit: 'paragraphs',
        count: 3,
        startWithLorem: true,
      }),
      expect.any(Function)
    );
    expect(ids().status.classList.contains('success')).toBe(true);
  });

  it('forwards the chosen unit, count, and classic toggle', async () => {
    activeDocsTab();
    await importPopup();
    spies.tabSend.mockImplementation(
      (_t: unknown, _m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, message: 'done' })
    );
    ids().loremCount.value = '40';
    ids().loremUnit.value = 'words';
    ids().loremClassic.checked = false;
    ids().loremInsert.click();
    await vi.waitFor(() => expect(ids().status.textContent).toContain('done'));
    expect(spies.tabSend).toHaveBeenCalledWith(
      5,
      expect.objectContaining({
        unit: 'words',
        count: 40,
        startWithLorem: false,
      }),
      expect.any(Function)
    );
  });

  it('reports insertion errors from the tab', async () => {
    activeDocsTab();
    await importPopup();
    spies.tabSend.mockImplementation(
      (_t: unknown, _m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: false, error: 'Editor not found.' })
    );
    ids().loremInsert.click();
    await vi.waitFor(() =>
      expect(ids().status.textContent).toBe('Editor not found.')
    );
    expect(ids().status.classList.contains('error')).toBe(true);
  });

  it('handles a dead tab channel for lorem insertion', async () => {
    activeDocsTab();
    await importPopup();
    spies.tabSend.mockImplementation(() => {
      // never calls back — simulating is covered in the citation flow;
      // here we just ensure no synchronous throw
      return undefined as never;
    });
    ids().loremInsert.click();
    expect(ids().status.textContent).toContain('Inserting lorem ipsum');
  });

  it('keeps lorem insert disabled without a docs tab', async () => {
    spies.query.mockImplementation(
      (_q: unknown, callback: (tabs: unknown[]) => void) =>
        callback([{ id: 5, url: 'https://example.com' }])
    );
    await importPopup();
    await vi.waitFor(() =>
      expect(ids().status.textContent).toContain('Open a Google Doc')
    );
    expect(ids().loremInsert.disabled).toBe(true);
  });
});

describe('popup add-citation flow', () => {
  const fetchFirst = async (): Promise<void> => {
    activeDocsTab();
    spies.runtimeSend.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, source })
    );
    await importPopup();
    const { form, input } = ids();
    input.value = '10.1000/xyz';
    form.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(ids().addButton.disabled).toBe(false));
  };

  it('sends the citation to the docs tab', async () => {
    await fetchFirst();
    spies.tabSend.mockImplementation(
      (_t: unknown, _m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, message: 'Citation added.' })
    );
    ids().addButton.click();
    await vi.waitFor(() =>
      expect(ids().status.textContent).toContain('Citation added.')
    );
    expect(spies.tabSend).toHaveBeenCalledWith(
      5,
      expect.objectContaining({
        type: 'google-docs-companion:add-citation',
        source,
      }),
      expect.any(Function)
    );
    expect(ids().status.textContent).toContain('close this popup');
    expect(ids().status.classList.contains('success')).toBe(true);
  });

  it('reports automation errors from the tab', async () => {
    await fetchFirst();
    spies.tabSend.mockImplementation(
      (_t: unknown, _m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: false, error: 'Sidebar never opened.' })
    );
    ids().addButton.click();
    await vi.waitFor(() =>
      expect(ids().status.textContent).toBe('Sidebar never opened.')
    );
    expect(ids().status.classList.contains('error')).toBe(true);
  });

  it('handles a dead tab channel', async () => {
    await fetchFirst();
    spies.tabSend.mockImplementation(() => {
      throw new Error('Could not establish connection');
    });
    ids().addButton.click();
    await vi.waitFor(() =>
      expect(ids().status.textContent).toContain(
        'Could not establish connection'
      )
    );
    expect(ids().status.textContent).toContain('Reload the Google Doc');
  });
});
