import type { CitationSource, CitationStyle } from '../../shared/types';
import {
  clickElement,
  fillInput,
  findClickableByText,
  findInputsByLabels,
  findLabeledCombobox,
  firstInputByLabels,
  isElementVisible,
  normalizeFieldLabel,
  sleep,
  waitFor,
  type TextMatchMode,
} from './dom';
import { citationFieldValues, personFields } from './fields';

export interface AutomationResult {
  message: string;
  authorsFilled: number;
  warnings: string[];
}

export interface AutomationOptions {
  style: CitationStyle;
  reviewBeforeSave: boolean;
  onStatus?: (status: string) => void;
}

const visible = (element: Element | null): HTMLElement | null =>
  element instanceof HTMLElement && isElementVisible(element) ? element : null;

const MODERN_SIDEBAR_SELECTOR = '.appsKixCitationsSidebarMainViewContainer';
const MODERN_FORM_SELECTOR = '.appsKixCitationsSidebarSearchView';
const LEGACY_FORM_SELECTOR = '.kix-citations-source-type-select';

const citationsSidebar = (): HTMLElement | null =>
  visible(document.querySelector(MODERN_SIDEBAR_SELECTOR)) ??
  visible(document.querySelector('.kix-citations-sidebar'));

const selectVisible = (selector: string): HTMLElement | null =>
  visible(document.querySelector(selector));

const sourceFormVisible = (): HTMLElement | null =>
  selectVisible(LEGACY_FORM_SELECTOR) ?? selectVisible(MODERN_FORM_SELECTOR);

const openCitationsSidebar = async (): Promise<HTMLElement> => {
  const existing = citationsSidebar();
  if (existing) {
    return existing;
  }

  const menubar = document.querySelector<HTMLElement>('#docs-menubar');
  const toolsButton =
    visible(document.getElementById('docs-tools-menu')) ??
    (menubar ? findClickableByText(menubar, 'tools', 'exact') : null);
  if (!toolsButton) {
    throw new Error('Could not find the Google Docs Tools menu.');
  }

  await clickElement(toolsButton);
  const citationsItem = await waitFor(
    () => findClickableByText(document.body, 'citations', 'prefix'),
    3000,
    80,
    'the Tools → Citations menu item'
  );
  await clickElement(citationsItem);
  return waitFor(citationsSidebar, 5000, 100, 'the Citations sidebar');
};

type ControlProbe = () => HTMLElement | null;

const findSelectOption = (
  optionText: string,
  mode: TextMatchMode
): HTMLElement | null => {
  const popups = Array.from(
    document.querySelectorAll<HTMLElement>(
      '[role="listbox"], [role="menu"], .goog-menu'
    )
  )
    .filter(isElementVisible)
    .reverse();
  for (const popup of popups) {
    const option = findClickableByText(popup, optionText, mode);
    if (option) {
      return option;
    }
  }
  return findClickableByText(document.body, optionText, mode);
};

const chooseSelect = async (
  controlProbe: ControlProbe,
  optionText: string,
  mode: TextMatchMode,
  description: string
): Promise<void> => {
  const control = await waitFor(controlProbe, 3500, 80, description);
  await clickElement(control);
  const option = await waitFor(
    () => findSelectOption(optionText, mode),
    2500,
    70,
    `the ${optionText} option`
  );
  await clickElement(option);
  await sleep(300);
};

const legacyOrLabeledSelect =
  (legacySelector: string, label: string): ControlProbe =>
  () =>
    selectVisible(legacySelector) ?? findLabeledCombobox(document, label);

const formatSelectProbe = (): HTMLElement | null =>
  selectVisible('.kix-citations-format-select') ??
  findLabeledCombobox(document, 'format style') ??
  findLabeledCombobox(document, 'citation style') ??
  findLabeledCombobox(document, 'format');

const startSourceForm = async (sidebar: HTMLElement): Promise<void> => {
  if (sourceFormVisible()) {
    return;
  }
  const addButton =
    visible(
      sidebar.querySelector('.appsKixCitationsSidebarAddCitationButton')
    ) ?? findClickableByText(sidebar, 'add citation source', 'contains');
  if (!addButton) {
    throw new Error('Could not find the “Add citation source” button.');
  }
  await clickElement(addButton);
  await waitFor(sourceFormVisible, 4000, 90, 'the citation source form');
};

const inputAt = (
  root: ParentNode,
  aliases: string[],
  index: number
): HTMLInputElement | HTMLTextAreaElement | null =>
  findInputsByLabels(root, aliases)[index] ?? null;

const fillIndexedInput = (
  root: ParentNode,
  aliases: string[],
  index: number,
  value: string
): boolean => {
  if (!value) {
    return false;
  }
  const input = inputAt(root, aliases, index);
  if (!input) {
    return false;
  }
  fillInput(input, value);
  return true;
};

const findCheckboxesByLabels = (
  root: ParentNode,
  aliases: string[]
): HTMLInputElement[] => {
  const normalizedAliases = aliases.map(normalizeFieldLabel);
  return Array.from(
    root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
  ).filter((input) => {
    const label = normalizeFieldLabel(
      input.getAttribute('aria-label') ??
        input.getAttribute('title') ??
        input.getAttribute('placeholder')
    );
    return normalizedAliases.includes(label);
  });
};

const corporationCheckboxAt = (
  root: ParentNode,
  index: number
): HTMLInputElement | null =>
  findCheckboxesByLabels(root, [
    'corporation/organisation',
    'corporation/organization',
  ])[index] ?? null;

const fillCorporationContributor = async (
  root: ParentNode,
  index: number,
  literal: string
): Promise<boolean> => {
  const checkbox = corporationCheckboxAt(root, index);
  if (!checkbox) {
    return false;
  }
  if (!checkbox.checked) {
    await clickElement(checkbox);
  }
  try {
    await waitFor(
      () =>
        findInputsByLabels(root, [
          'corporation/organisation name',
          'corporation/organization name',
          'corporation name',
          'organisation name',
          'organization name',
        ]).length > index,
      1200,
      70,
      'the corporation name field'
    );
  } catch {
    return false;
  }
  return fillIndexedInput(
    root,
    [
      'corporation/organisation name',
      'corporation/organization name',
      'corporation name',
      'organisation name',
      'organization name',
    ],
    index,
    literal
  );
};

const contributorRows = (sidebar: HTMLElement): HTMLElement[] =>
  Array.from(
    sidebar.querySelectorAll<HTMLElement>(
      '.appsKixCitationsSidebarFormViewFormContributorContainer'
    )
  ).filter(isElementVisible);

const contributorRoot = (
  sidebar: HTMLElement,
  index: number
): { root: ParentNode; inputIndex: number } => {
  const row = contributorRows(sidebar)[index];
  return row
    ? { root: row, inputIndex: 0 }
    : { root: sidebar, inputIndex: index };
};

const fillContributors = async (
  sidebar: HTMLElement,
  source: CitationSource
): Promise<{ filled: number; warning?: string }> => {
  const authors = source.authors.slice(0, 100);
  if (!authors.length) {
    return { filled: 0 };
  }

  for (let index = 1; index < authors.length; index += 1) {
    const contributorButton =
      visible(
        sidebar.querySelector('.appsKixCitationsSidebarAddContributorButton')
      ) ?? findClickableByText(sidebar, 'contributor', 'contains');
    if (!contributorButton) {
      return {
        filled: 0,
        warning: 'Could not find the “+ Contributor” button.',
      };
    }
    await clickElement(contributorButton);
    try {
      await waitFor(
        () =>
          contributorRows(sidebar).length > index ||
          findInputsByLabels(sidebar, ['first name', 'given name']).length >
            index,
        1200,
        70,
        'the added contributor row'
      );
    } catch {
      return {
        filled: 0,
        warning: 'Google Docs did not add another contributor row.',
      };
    }
  }

  let filled = 0;
  for (const [index, author] of authors.entries()) {
    const { root, inputIndex } = contributorRoot(sidebar, index);
    if (author.literal && !author.family) {
      const corporationFilled = await fillCorporationContributor(
        root,
        inputIndex,
        author.literal
      );
      const fallbackFilled = corporationFilled
        ? false
        : fillIndexedInput(
            root,
            ['last name', 'family name', 'surname'],
            inputIndex,
            author.literal
          );
      if (corporationFilled || fallbackFilled) {
        filled += 1;
      }
      continue;
    }

    const person = personFields(author);
    const firstFilled = fillIndexedInput(
      root,
      ['first name', 'given name'],
      inputIndex,
      person.first
    );
    fillIndexedInput(
      root,
      ['middle', 'middle name'],
      inputIndex,
      person.middle
    );
    const lastFilled = fillIndexedInput(
      root,
      ['last name', 'family name', 'surname'],
      inputIndex,
      person.last
    );
    if (firstFilled || lastFilled) {
      filled += 1;
    }
  }

  const warning =
    source.authors.length > authors.length
      ? `Only the first ${authors.length} contributors were entered.`
      : undefined;
  return warning ? { filled, warning } : { filled };
};

const fillMetadata = (
  sidebar: HTMLElement,
  source: CitationSource
): string[] => {
  const missingRequired: string[] = [];
  for (const field of citationFieldValues(source)) {
    const input = firstInputByLabels(sidebar, field.labels);
    if (input) {
      fillInput(input, field.value);
    } else if (field.required) {
      missingRequired.push(field.labels[0] ?? 'unknown');
    }
  }
  return missingRequired;
};

const controlDisabled = (element: HTMLElement): boolean =>
  (element instanceof HTMLButtonElement && element.disabled) ||
  element.getAttribute('aria-disabled') === 'true';

const submitButton = (sidebar: HTMLElement): HTMLElement | null => {
  const modern = visible(
    document.querySelector('button.DocsSidebarComponentsFullWidthButtonFooter')
  );
  if (
    modern &&
    (modern.textContent ?? '')
      .toLocaleLowerCase()
      .includes('add citation source')
  ) {
    return modern;
  }

  const bottom = document.querySelector<HTMLElement>(
    '.kix-citations-create-view-bottom'
  );
  return (
    (bottom
      ? findClickableByText(bottom, 'add citation source', 'contains')
      : null) ?? findClickableByText(sidebar, 'add citation source', 'contains')
  );
};

const submitForm = async (sidebar: HTMLElement): Promise<void> => {
  const button = await waitFor(
    () => {
      const candidate = submitButton(sidebar);
      return candidate && !controlDisabled(candidate) ? candidate : null;
    },
    5000,
    100,
    'the enabled final “Add citation source” button'
  );
  await clickElement(button);

  try {
    await waitFor(
      () => (sourceFormVisible() ? null : true),
      5000,
      150,
      'Google Docs to save the citation source'
    );
  } catch {
    if (sourceFormVisible()) {
      throw new Error(
        'The citation form is still open. Google Docs may require a missing recommended field; review the highlighted form.'
      );
    }
  }
};

/**
 * Drives Google Docs' own citations sidebar. Google does not expose a public
 * API for citation sources, so this uses accessible labels, stable-ish
 * citations classes, and pointer-like events as a best-effort automation layer.
 */
export const addCitationToGoogleDocs = async (
  source: CitationSource,
  options: AutomationOptions
): Promise<AutomationResult> => {
  const status = options.onStatus ?? (() => undefined);
  const warnings: string[] = [];

  status('Opening the Google Docs citations sidebar…');
  const sidebar = await openCitationsSidebar();

  if (options.style !== 'current') {
    status(`Selecting ${options.style} citation style…`);
    try {
      await chooseSelect(
        formatSelectProbe,
        options.style,
        'prefix',
        'the citation style selector'
      );
    } catch {
      warnings.push(
        'Could not change the citation style; the current Google Docs style was kept.'
      );
    }
  }

  status('Starting a new citation source…');
  await startSourceForm(sidebar);

  status(`Selecting ${source.sourceType}…`);
  await chooseSelect(
    legacyOrLabeledSelect('.kix-citations-source-type-select', 'source type'),
    source.sourceType,
    'exact',
    'the source type selector'
  );

  status('Selecting Website access…');
  await chooseSelect(
    legacyOrLabeledSelect('.kix-citations-accessed-by-select', 'accessed by'),
    source.accessedBy,
    'exact',
    'the access type selector'
  );

  await sleep(350);
  status('Entering contributors…');
  const contributors = await fillContributors(sidebar, source);
  if (contributors.warning) {
    warnings.push(contributors.warning);
  }

  status('Entering Crossref metadata…');
  const missing = fillMetadata(sidebar, source);
  if (missing.length) {
    throw new Error(
      `Could not find required Google Docs field(s): ${missing.join(', ')}.`
    );
  }

  if (options.reviewBeforeSave) {
    return {
      message:
        'The citation form is filled and ready for review. Click “Add citation source” in Google Docs to save it.',
      authorsFilled: contributors.filled,
      warnings,
    };
  }

  status('Saving the citation source…');
  await submitForm(sidebar);
  return {
    message: `Added “${source.title}” to the Google Docs citations tool.`,
    authorsFilled: contributors.filled,
    warnings,
  };
};
