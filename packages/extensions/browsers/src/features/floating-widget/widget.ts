export interface PanelElements {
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

export const HOST_ID = 'google-docs-companion-host';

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
    width: 360px; max-width: calc(100vw - 36px); max-height: min(680px, calc(100vh - 100px));
    overflow: auto; border: 1px solid #dadce0; border-radius: 12px;
    background: #f8f9fa; color: #202124;
    box-shadow: 0 8px 28px rgb(60 64 67 / 30%);
    font: 13px/1.45 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }
  .header {
    display: flex; align-items: center; justify-content: space-between;
    padding: 14px 16px; border-bottom: 1px solid #e8eaed; background: white;
  }
  .title { color: #1a73e8; font-weight: 700; font-size: 16px; }
  .subtitle { margin-top: 3px; color: #5f6368; font-size: 11px; }
  .close {
    border: 0; background: transparent; color: #5f6368; cursor: pointer;
    font-size: 22px; line-height: 1; padding: 0 4px;
  }
  form { display: grid; gap: 11px; padding: 14px 16px; }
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
    margin: 0 16px 12px; padding: 10px; border: 1px solid #e8eaed;
    border-radius: 8px; background: white;
  }
  .preview strong { display: block; margin-bottom: 4px; }
  .preview span { display: block; color: #5f6368; font-size: 12px; margin-top: 2px; }
  .status {
    min-height: 18px; margin: 0; padding: 0 16px 14px; color: #5f6368; font-size: 12px;
    white-space: pre-wrap;
  }
  .status.error { color: #b3261e; }
  .status.success { color: #137333; }
  .hint { margin: 0; padding: 0 16px 14px; color: #5f6368; font-size: 11px; }
  .lorem {
    display: grid; gap: 8px; margin: 0 16px 12px; padding-top: 12px;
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
      <div>
        <div class="title">Google Docs Companion</div>
        <div class="subtitle">Crossref DOI citations + lorem ipsum for Google Docs</div>
      </div>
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
    <p class="hint">Fetch a DOI, review the metadata, then add it. Automation progress appears here.</p>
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

export const mountFloatingWidget = (): PanelElements => {
  document.getElementById(HOST_ID)?.remove();

  const host = document.createElement('div');
  host.id = HOST_ID;
  const shadow = host.attachShadow({ mode: 'open' });
  const styleElement = document.createElement('style');
  styleElement.textContent = css;
  const container = document.createElement('div');
  container.innerHTML = html;
  shadow.append(styleElement, container);
  document.body.appendChild(host);

  return {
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
};
