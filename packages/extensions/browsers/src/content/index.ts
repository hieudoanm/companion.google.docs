import { addCitationToGoogleDocs } from '../features/google-docs/automation';
import {
  copyToClipboard,
  insertTextIntoGoogleDocs,
} from '../features/google-docs/insert';
import { authorsSummary, metadataSummary } from '../features/crossref/citation';
import { generateLorem } from '../features/lorem/generate';
import { createLogger } from '../shared/logger';
import { fetchDoi } from '../shared/runtime';
import {
  isAddCitationMessage,
  isInsertLoremMessage,
  type AddCitationMessage,
  type AddCitationResponse,
  type CitationSource,
  type CitationStyle,
  type InsertLoremMessage,
  type InsertLoremResponse,
  type LoremUnit,
} from '../shared/types';

const log = createLogger('content');
const HOST_ID = 'google-docs-companion-host';

interface PanelElements {
  host: HTMLElement;
  launcher: HTMLButtonElement;
  panel: HTMLElement;
  close: HTMLButtonElement;
  form: HTMLFormElement;
  input: HTMLInputElement;
  style: HTMLSelectElement;
  review: HTMLInputElement;
  fetchButton: HTMLButtonElement;
  addButton: HTMLButtonElement;
  preview: HTMLElement;
  previewTitle: HTMLElement;
  previewAuthors: HTMLElement;
  previewMetadata: HTMLElement;
  loremCount: HTMLInputElement;
  loremUnit: HTMLSelectElement;
  loremClassic: HTMLInputElement;
  loremInsert: HTMLButtonElement;
  status: HTMLElement;
}

let elements: PanelElements | null = null;
let currentSource: CitationSource | null = null;
let running = false;

const css = `
  :host { all: initial; }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  .launcher {
    position: fixed; right: 18px; bottom: 18px; z-index: 2147483647;
    width: 48px; height: 48px; border: 0; border-radius: 50%;
    background: #1a73e8; color: white; cursor: pointer;
    box-shadow: 0 4px 14px rgb(60 64 67 / 35%);
    font: 700 13px/1 system-ui, sans-serif;
  }
  .launcher:hover { background: #1558b0; }
  .panel {
    position: fixed; right: 18px; bottom: 76px; z-index: 2147483647;
    width: 340px; max-width: calc(100vw - 36px); max-height: min(680px, calc(100vh - 100px));
    overflow: auto; border: 1px solid #dadce0; border-radius: 12px;
    background: white; color: #202124;
    box-shadow: 0 8px 28px rgb(60 64 67 / 30%);
    font: 13px/1.45 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 12px 14px; border-bottom: 1px solid #e8eaed;
  }
  .title { font-weight: 700; font-size: 14px; }
  .close {
    border: 0; background: transparent; color: #5f6368; cursor: pointer;
    font-size: 22px; line-height: 1; padding: 0 4px;
  }
  form { display: grid; gap: 10px; padding: 14px; }
  label { display: grid; gap: 5px; font-weight: 600; color: #3c4043; }
  input[type="text"], select {
    width: 100%; border: 1px solid #dadce0; border-radius: 7px;
    padding: 8px 9px; color: #202124; background: white;
    font: inherit;
  }
  input[type="text"]:focus, select:focus { outline: 2px solid #a8c7fa; border-color: #1a73e8; }
  .check { display: flex; align-items: center; gap: 7px; font-weight: 500; }
  .check input { width: 14px; height: 14px; accent-color: #1a73e8; }
  .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .button {
    border: 1px solid #dadce0; border-radius: 7px; padding: 8px 10px;
    background: white; color: #1a73e8; cursor: pointer; font: 700 13px system-ui, sans-serif;
  }
  .button.primary { border-color: #1a73e8; background: #1a73e8; color: white; }
  .button:disabled { opacity: .5; cursor: not-allowed; }
  .preview {
    margin: 0 14px 12px; padding: 10px; border: 1px solid #e8eaed;
    border-radius: 8px; background: #f8f9fa;
  }
  .preview strong { display: block; margin-bottom: 4px; }
  .preview span { display: block; color: #5f6368; font-size: 12px; margin-top: 2px; }
  .status {
    min-height: 18px; margin: 0; padding: 0 14px 14px; color: #5f6368; font-size: 12px;
    white-space: pre-wrap;
  }
  .status.error { color: #b3261e; }
  .status.success { color: #137333; }
  .lorem {
    display: grid; gap: 8px; margin: 0 14px 12px; padding-top: 12px;
    border-top: 1px solid #e8eaed;
  }
  .lorem-title { font-weight: 700; font-size: 12px; color: #3c4043; }
  .lorem-row { display: grid; grid-template-columns: 5.5rem 1fr; gap: 8px; }
  .lorem input[type="number"], .lorem select {
    width: 100%; border: 1px solid #dadce0; border-radius: 7px;
    padding: 7px 8px; color: #202124; background: white; font: inherit;
  }
  .lorem input[type="number"]:focus, .lorem select:focus {
    outline: 2px solid #a8c7fa; border-color: #1a73e8;
  }
`;

const html = `
  <button class="launcher" type="button" title="Google Docs Companion">DOI</button>
  <section class="panel" hidden aria-label="Google Docs Companion">
    <div class="header">
      <div class="title">DOI → Google Docs citations</div>
      <button class="close" type="button" aria-label="Close">×</button>
    </div>
    <form>
      <label>
        DOI or DOI link
        <input class="doi" type="text" inputmode="url" autocomplete="off" spellcheck="false" placeholder="10.1038/nature12373 or https://doi.org/…" />
      </label>
      <label>
        Citation style
        <select class="style">
          <option value="current">Use current Google Docs style</option>
          <option value="APA">APA</option>
          <option value="MLA">MLA</option>
          <option value="Chicago Author-Date">Chicago Author-Date</option>
        </select>
      </label>
      <label class="check">
        <input class="review" type="checkbox" />
        Review the form before saving
      </label>
      <div class="actions">
        <button class="button fetch" type="submit">Fetch metadata</button>
        <button class="button primary add" type="button" disabled>Add citation</button>
      </div>
    </form>
    <div class="preview" hidden>
      <strong class="preview-title"></strong>
      <span class="preview-authors"></span>
      <span class="preview-metadata"></span>
    </div>
    <div class="lorem">
      <div class="lorem-title">Lorem ipsum</div>
      <div class="lorem-row">
        <input class="lorem-count" type="number" min="1" max="50" value="3" aria-label="Amount" />
        <select class="lorem-unit" aria-label="Unit">
          <option value="paragraphs">paragraphs</option>
          <option value="sentences">sentences</option>
          <option value="words">words</option>
        </select>
      </div>
      <label class="check">
        <input class="lorem-classic" type="checkbox" checked />
        Start with “Lorem ipsum…”
      </label>
      <button class="button primary lorem-insert" type="button">Insert at cursor</button>
    </div>
    <p class="status" role="status"></p>
  </section>
`;

const requiredElement = <T extends Element>(
  root: ParentNode,
  selector: string
): T => {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`Companion panel is missing ${selector}.`);
  }
  return element;
};

const ensurePanel = (): PanelElements => {
  if (elements) {
    return elements;
  }
  const host = document.createElement('div');
  host.id = HOST_ID;
  const shadow = host.attachShadow({ mode: 'open' });
  const styleElement = document.createElement('style');
  styleElement.textContent = css;
  const container = document.createElement('div');
  container.innerHTML = html;
  shadow.append(styleElement, container);
  document.body.appendChild(host);

  elements = {
    host,
    launcher: requiredElement(shadow, '.launcher'),
    panel: requiredElement(shadow, '.panel'),
    close: requiredElement(shadow, '.close'),
    form: requiredElement(shadow, 'form'),
    input: requiredElement(shadow, '.doi'),
    style: requiredElement(shadow, '.style'),
    review: requiredElement(shadow, '.review'),
    fetchButton: requiredElement(shadow, '.fetch'),
    addButton: requiredElement(shadow, '.add'),
    preview: requiredElement(shadow, '.preview'),
    previewTitle: requiredElement(shadow, '.preview-title'),
    previewAuthors: requiredElement(shadow, '.preview-authors'),
    previewMetadata: requiredElement(shadow, '.preview-metadata'),
    loremCount: requiredElement(shadow, '.lorem-count'),
    loremUnit: requiredElement(shadow, '.lorem-unit'),
    loremClassic: requiredElement(shadow, '.lorem-classic'),
    loremInsert: requiredElement(shadow, '.lorem-insert'),
    status: requiredElement(shadow, '.status'),
  };
  wirePanel(elements);
  return elements;
};

const setStatus = (
  ui: PanelElements,
  message: string,
  kind: 'info' | 'error' | 'success' = 'info'
): void => {
  ui.status.textContent = message;
  ui.status.classList.toggle('error', kind === 'error');
  ui.status.classList.toggle('success', kind === 'success');
};

const showPanel = (ui: PanelElements): void => {
  ui.panel.hidden = false;
  ui.launcher.hidden = true;
};

const hidePanel = (ui: PanelElements): void => {
  ui.panel.hidden = true;
  ui.launcher.hidden = false;
};

const renderPreview = (ui: PanelElements, source: CitationSource): void => {
  ui.preview.hidden = false;
  ui.previewTitle.textContent = source.title;
  ui.previewAuthors.textContent = authorsSummary(source);
  ui.previewMetadata.textContent =
    metadataSummary(source) || `${source.sourceType} · ${source.doi}`;
  ui.addButton.disabled = false;
};

const setBusy = (ui: PanelElements, busy: boolean): void => {
  ui.fetchButton.disabled = busy;
  ui.addButton.disabled = busy || !currentSource;
};

const lookup = async (ui: PanelElements): Promise<CitationSource | null> => {
  setBusy(ui, true);
  setStatus(ui, 'Fetching metadata from Crossref…');
  try {
    const response = await fetchDoi(ui.input.value);
    if (!response.ok) {
      currentSource = null;
      ui.preview.hidden = true;
      setStatus(ui, response.error, 'error');
      return null;
    }
    currentSource = response.source;
    renderPreview(ui, response.source);
    setStatus(
      ui,
      'Metadata ready. Review it, then add it to Citations.',
      'success'
    );
    return response.source;
  } catch (error) {
    currentSource = null;
    ui.preview.hidden = true;
    setStatus(
      ui,
      error instanceof Error ? error.message : 'The Crossref lookup failed.',
      'error'
    );
    return null;
  } finally {
    setBusy(ui, false);
  }
};

const resultText = (message: string, warnings: string[]): string =>
  [message, warnings.length ? `Warnings: ${warnings.join(' ')}` : '']
    .filter(Boolean)
    .join('\n');

const addCurrentSource = async (
  ui: PanelElements,
  source: CitationSource,
  style: CitationStyle,
  reviewBeforeSave: boolean
): Promise<AddCitationResponse> => {
  if (running) {
    return {
      ok: false,
      error: 'A citation is already being added. Wait for it to finish.',
    };
  }
  running = true;
  showPanel(ui);
  setBusy(ui, true);
  try {
    const result = await addCitationToGoogleDocs(source, {
      style,
      reviewBeforeSave,
      onStatus: (message) => setStatus(ui, message),
    });
    const message = resultText(result.message, result.warnings);
    setStatus(ui, message, 'success');
    return { ok: true, message };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Could not automate the Google Docs citations tool.';
    setStatus(
      ui,
      `${message}\nThe fetched metadata remains visible above for manual entry.`,
      'error'
    );
    return { ok: false, error: message };
  } finally {
    running = false;
    setBusy(ui, false);
  }
};

const insertLorem = async (
  ui: PanelElements,
  options: { unit: LoremUnit; count: number; startWithLorem: boolean }
): Promise<InsertLoremResponse> => {
  const text = generateLorem(options);
  const outcome = insertTextIntoGoogleDocs(text);
  if (outcome.ok) {
    const message = `Inserted ${options.count} ${options.unit} of lorem ipsum at the cursor.`;
    setStatus(ui, message, 'success');
    return { ok: true, message };
  }
  const copied = await copyToClipboard(text);
  if (copied) {
    const message = `${outcome.error}\nThe generated text is on your clipboard — paste it with Ctrl+V / Cmd+V.`;
    setStatus(ui, message, 'error');
    return { ok: false, error: message };
  }
  setStatus(ui, outcome.error, 'error');
  return { ok: false, error: outcome.error };
};

const wirePanel = (ui: PanelElements): void => {
  ui.launcher.addEventListener('click', () => {
    showPanel(ui);
    ui.input.focus();
  });
  ui.close.addEventListener('click', () => hidePanel(ui));
  ui.input.addEventListener('input', () => {
    currentSource = null;
    ui.preview.hidden = true;
    ui.addButton.disabled = true;
  });
  ui.form.addEventListener('submit', (event) => {
    event.preventDefault();
    void lookup(ui);
  });
  ui.addButton.addEventListener('click', () => {
    if (!currentSource) {
      return;
    }
    void addCurrentSource(
      ui,
      currentSource,
      ui.style.value as CitationStyle,
      ui.review.checked
    );
  });
  ui.loremInsert.addEventListener('click', () => {
    void insertLorem(ui, {
      unit: ui.loremUnit.value as LoremUnit,
      count: Number(ui.loremCount.value),
      startWithLorem: ui.loremClassic.checked,
    });
  });
};

const handleInsertLorem = async (
  message: InsertLoremMessage
): Promise<InsertLoremResponse> => {
  const ui = ensurePanel();
  return insertLorem(ui, {
    unit: message.unit,
    count: message.count,
    startWithLorem: message.startWithLorem,
  });
};

const handleAddCitation = async (
  message: AddCitationMessage
): Promise<AddCitationResponse> => {
  const ui = ensurePanel();
  showPanel(ui);
  currentSource = message.source;
  ui.input.value = message.source.doi;
  ui.style.value = message.style;
  ui.review.checked = message.reviewBeforeSave;
  renderPreview(ui, message.source);
  return addCurrentSource(
    ui,
    message.source,
    message.style,
    message.reviewBeforeSave
  );
};

chrome.runtime.onMessage.addListener((raw, _sender, sendResponse) => {
  if (isAddCitationMessage(raw)) {
    void handleAddCitation(raw)
      .then(sendResponse)
      .catch((error: unknown) => {
        log.error('citation automation failed', error);
        sendResponse({
          ok: false,
          error:
            error instanceof Error
              ? error.message
              : 'Could not add the citation source.',
        } satisfies AddCitationResponse);
      });
    return true;
  }
  if (isInsertLoremMessage(raw)) {
    void handleInsertLorem(raw)
      .then(sendResponse)
      .catch((error: unknown) => {
        log.error('lorem insertion failed', error);
        sendResponse({
          ok: false,
          error:
            error instanceof Error
              ? error.message
              : 'Could not insert the lorem ipsum text.',
        } satisfies InsertLoremResponse);
      });
    return true;
  }
  return false;
});

if (document.body) {
  ensurePanel();
} else {
  document.addEventListener('DOMContentLoaded', ensurePanel, { once: true });
}
