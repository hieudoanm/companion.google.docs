import { authorsSummary, metadataSummary } from '../features/crossref/citation';
import {
  fetchDoi,
  isGoogleDocsDocumentUrl,
  queryActiveTab,
  sendCitationToTab,
  sendLoremToTab,
} from '../shared/runtime';
import type { CitationSource, CitationStyle, LoremUnit } from '../shared/types';

const element = <T extends HTMLElement>(id: string): T => {
  const found = document.getElementById(id);
  if (!found) {
    throw new Error(`Missing popup element #${id}`);
  }
  return found as T;
};

const form = element<HTMLFormElement>('doiForm');
const input = element<HTMLInputElement>('doiInput');
const styleInput = element<HTMLSelectElement>('styleInput');
const reviewInput = element<HTMLInputElement>('reviewInput');
const fetchButton = element<HTMLButtonElement>('fetchButton');
const addButton = element<HTMLButtonElement>('addButton');
const preview = element<HTMLElement>('preview');
const previewTitle = element<HTMLElement>('previewTitle');
const previewAuthors = element<HTMLElement>('previewAuthors');
const previewMetadata = element<HTMLElement>('previewMetadata');
const statusElement = element<HTMLElement>('status');
const loremCount = element<HTMLInputElement>('loremCount');
const loremUnit = element<HTMLSelectElement>('loremUnit');
const loremClassic = element<HTMLInputElement>('loremClassic');
const loremInsert = element<HTMLButtonElement>('loremInsert');

let currentSource: CitationSource | null = null;
let docsTabId: number | null = null;

const setStatus = (
  message: string,
  kind: 'info' | 'error' | 'success' = 'info'
): void => {
  statusElement.textContent = message;
  statusElement.classList.toggle('error', kind === 'error');
  statusElement.classList.toggle('success', kind === 'success');
};

const updateButtons = (): void => {
  addButton.disabled = !currentSource || docsTabId === null;
  loremInsert.disabled = docsTabId === null;
};

const renderPreview = (source: CitationSource): void => {
  preview.classList.add('visible');
  previewTitle.textContent = source.title;
  previewAuthors.textContent = authorsSummary(source);
  previewMetadata.textContent =
    metadataSummary(source) || `${source.sourceType} · ${source.doi}`;
};

const refreshActiveTab = async (): Promise<void> => {
  try {
    const tab = await queryActiveTab();
    docsTabId =
      tab?.id !== undefined && isGoogleDocsDocumentUrl(tab.url) ? tab.id : null;
    if (docsTabId === null) {
      setStatus(
        'Open a Google Doc in the active tab before adding a citation.'
      );
    }
  } catch {
    docsTabId = null;
  }
  updateButtons();
};

form.addEventListener('submit', (event) => {
  event.preventDefault();
  void (async () => {
    fetchButton.disabled = true;
    setStatus('Fetching metadata from Crossref…');
    try {
      const response = await fetchDoi(input.value);
      if (!response.ok) {
        currentSource = null;
        preview.classList.remove('visible');
        setStatus(response.error, 'error');
        return;
      }
      currentSource = response.source;
      renderPreview(response.source);
      setStatus(
        docsTabId === null
          ? 'Metadata ready. Open the target Google Doc in this tab, then add it.'
          : 'Metadata ready. Click “Add citation”.',
        'success'
      );
    } catch (error) {
      currentSource = null;
      preview.classList.remove('visible');
      setStatus(
        error instanceof Error ? error.message : 'The Crossref lookup failed.',
        'error'
      );
    } finally {
      fetchButton.disabled = false;
      updateButtons();
    }
  })();
});

input.addEventListener('input', () => {
  currentSource = null;
  preview.classList.remove('visible');
  updateButtons();
});

addButton.addEventListener('click', () => {
  void (async () => {
    if (!currentSource || docsTabId === null) {
      return;
    }
    addButton.disabled = true;
    setStatus('Sending the citation to Google Docs…');
    try {
      const response = await sendCitationToTab(docsTabId, {
        type: 'google-docs-companion:add-citation',
        source: currentSource,
        style: styleInput.value as CitationStyle,
        reviewBeforeSave: reviewInput.checked,
      });
      if (!response.ok) {
        setStatus(response.error, 'error');
        return;
      }
      setStatus(
        `${response.message}\nYou can close this popup; progress is shown in the document panel.`,
        'success'
      );
    } catch (error) {
      setStatus(
        error instanceof Error
          ? `${error.message}\nReload the Google Doc if the extension was just installed or updated.`
          : 'Could not reach the Google Docs tab.',
        'error'
      );
    } finally {
      updateButtons();
    }
  })();
});

loremInsert.addEventListener('click', () => {
  void (async () => {
    if (docsTabId === null) {
      return;
    }
    loremInsert.disabled = true;
    setStatus('Inserting lorem ipsum into the document…');
    try {
      const response = await sendLoremToTab(docsTabId, {
        type: 'google-docs-companion:insert-lorem',
        unit: loremUnit.value as LoremUnit,
        count: Number(loremCount.value),
        startWithLorem: loremClassic.checked,
      });
      if (!response.ok) {
        setStatus(response.error, 'error');
        return;
      }
      setStatus(response.message, 'success');
    } catch (error) {
      setStatus(
        error instanceof Error
          ? `${error.message}\nReload the Google Doc if the extension was just installed or updated.`
          : 'Could not reach the Google Docs tab.',
        'error'
      );
    } finally {
      updateButtons();
    }
  })();
});

void refreshActiveTab();
