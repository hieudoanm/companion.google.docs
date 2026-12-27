import { addCitationToGoogleDocs } from '../features/google-docs/automation';
import {
  copyToClipboard,
  insertTextIntoGoogleDocs,
} from '../features/google-docs/insert';
import { authorsSummary, metadataSummary } from '../features/crossref/citation';
import { generateLorem } from '../features/lorem/generate';
import {
  mountFloatingWidget,
  type PanelElements,
} from '../features/floating-widget/widget';
import { fetchDoi } from '../shared/runtime';
import {
  type CitationSource,
  type CitationStyle,
  type LoremUnit,
} from '../shared/types';

let elements: PanelElements | null = null;
let currentSource: CitationSource | null = null;
let running = false;

const ensurePanel = (): PanelElements => {
  if (!elements) {
    elements = mountFloatingWidget();
    wirePanel(elements);
  }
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
): Promise<void> => {
  if (running) {
    setStatus(
      ui,
      'A citation is already being added. Wait for it to finish.',
      'error'
    );
    return;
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
  } finally {
    running = false;
    setBusy(ui, false);
  }
};

const insertLorem = async (
  ui: PanelElements,
  options: { unit: LoremUnit; count: number; startWithLorem: boolean }
): Promise<void> => {
  const text = generateLorem(options);
  const outcome = insertTextIntoGoogleDocs(text);
  if (outcome.ok) {
    const message = `Inserted ${options.count} ${options.unit} of lorem ipsum at the cursor.`;
    setStatus(ui, message, 'success');
    return;
  }
  const copied = await copyToClipboard(text);
  if (copied) {
    const message = `${outcome.error}\nThe generated text is on your clipboard — paste it with Ctrl+V / Cmd+V.`;
    setStatus(ui, message, 'error');
    return;
  }
  setStatus(ui, outcome.error, 'error');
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

if (document.body) {
  ensurePanel();
} else {
  document.addEventListener('DOMContentLoaded', ensurePanel, { once: true });
}
