export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => window.setTimeout(resolve, ms));

export const normalizeUiText = (value: string | null | undefined): string =>
  (value ?? '').replace(/\s+/g, ' ').trim().toLocaleLowerCase();

export const normalizeFieldLabel = (value: string | null | undefined): string =>
  normalizeUiText(value)
    .replace(/\s*\((?:recommended|required)\)\s*$/, '')
    .replace(/\*+$/, '')
    .trim();

export const isElementVisible = (element: Element): boolean => {
  const style = window.getComputedStyle(element);
  if (
    style.display === 'none' ||
    style.visibility === 'hidden' ||
    element.getAttribute('aria-hidden') === 'true'
  ) {
    return false;
  }
  return element.getClientRects().length > 0;
};

export const waitFor = async <T>(
  probe: () => T | null | undefined,
  timeoutMs = 5000,
  intervalMs = 80,
  description = 'page element'
): Promise<T> => {
  const started = Date.now();
  for (;;) {
    const value = probe();
    if (value !== null && value !== undefined) {
      return value;
    }
    if (Date.now() - started >= timeoutMs) {
      throw new Error(`Timed out waiting for ${description}.`);
    }
    await sleep(intervalMs);
  }
};

const visibleLeaves = (root: Element): HTMLElement[] => {
  const leaves: HTMLElement[] = [];
  for (const element of root.querySelectorAll<HTMLElement>('*')) {
    if (!element.children.length && isElementVisible(element)) {
      leaves.push(element);
    }
  }
  return leaves;
};

const clickTarget = (element: HTMLElement): HTMLElement => {
  const leaves = visibleLeaves(element);
  return leaves.at(-1) ?? element;
};

/**
 * Google Docs' Closure widgets often listen to mouseup/mousedown rather than
 * only click, so emit the same sequence a real pointer produces.
 */
export const clickElement = async (element: HTMLElement): Promise<void> => {
  const target = clickTarget(element);
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  const rect = target.getBoundingClientRect();
  const clientX = rect.left + rect.width / 2;
  const clientY = rect.top + rect.height / 2;
  const eventInit: MouseEventInit = {
    bubbles: true,
    cancelable: true,
    clientX,
    clientY,
    button: 0,
  };
  target.dispatchEvent(new MouseEvent('mousedown', eventInit));
  await sleep(20);
  target.dispatchEvent(new MouseEvent('mouseup', eventInit));
  target.dispatchEvent(new MouseEvent('click', eventInit));
  await sleep(80);
};

export type TextMatchMode = 'exact' | 'prefix' | 'contains';

const matchesText = (
  actual: string,
  expected: string,
  mode: TextMatchMode
): boolean => {
  const normalizedActual = normalizeUiText(actual);
  const normalizedExpected = normalizeUiText(expected);
  if (mode === 'exact') {
    return normalizedActual === normalizedExpected;
  }
  if (mode === 'prefix') {
    return normalizedActual.startsWith(normalizedExpected);
  }
  return normalizedActual.includes(normalizedExpected);
};

const INTERACTIVE_SELECTOR = [
  'button',
  '[role="button"]',
  '[role="menuitem"]',
  '[role="option"]',
  '.goog-menuitem',
  '.goog-flat-button',
  '.docs-material-menu-item',
].join(',');

const TEXT_CANDIDATE_SELECTOR = [
  INTERACTIVE_SELECTOR,
  'li',
  'div',
  'span',
  'a',
].join(',');

export const findClickableByText = (
  root: ParentNode,
  text: string,
  mode: TextMatchMode = 'exact'
): HTMLElement | null => {
  const interactive = Array.from(
    root.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTOR)
  ).filter(
    (element) =>
      isElementVisible(element) &&
      matchesText(element.textContent ?? '', text, mode)
  );
  if (interactive.length) {
    return interactive.at(-1) ?? null;
  }

  const candidates = Array.from(
    root.querySelectorAll<HTMLElement>(TEXT_CANDIDATE_SELECTOR)
  ).filter(
    (element) =>
      isElementVisible(element) &&
      matchesText(element.textContent ?? '', text, mode)
  );
  for (const candidate of candidates.reverse()) {
    const closest = candidate.closest<HTMLElement>(INTERACTIVE_SELECTOR);
    if (closest && isElementVisible(closest)) {
      return closest;
    }
    return candidate;
  }
  return null;
};

const LABELLED_COMPONENT_SELECTOR =
  '.appsDocsUiMaterialWizCommonLabelledcomponentsLabelledComponent';
const COMPONENT_LABEL_SELECTOR =
  '.appsDocsUiMaterialWizCommonLabelledcomponentsComponentLabel';

/**
 * Finds a modern Google Material select by the visible label in its labelled
 * component wrapper, while also supporting controls with direct aria-labels.
 */
export const findLabeledCombobox = (
  root: ParentNode,
  label: string
): HTMLElement | null => {
  const expected = normalizeFieldLabel(label);
  return (
    Array.from(root.querySelectorAll<HTMLElement>('[role="combobox"]'))
      .filter(isElementVisible)
      .find((control) => {
        if (
          normalizeFieldLabel(control.getAttribute('aria-label')) === expected
        ) {
          return true;
        }
        const labelled = control.closest(LABELLED_COMPONENT_SELECTOR);
        const visibleLabel = normalizeFieldLabel(
          labelled?.querySelector(COMPONENT_LABEL_SELECTOR)?.textContent
        );
        return visibleLabel === expected;
      }) ?? null
  );
};

export const fillInput = (
  input: HTMLInputElement | HTMLTextAreaElement,
  value: string
): void => {
  input.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  input.focus();
  const prototype =
    input instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value');
  if (descriptor?.set) {
    descriptor.set.call(input, value);
  } else {
    input.value = value;
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
  input.blur();
};

const labelMatches = (label: string, aliases: string[]): boolean =>
  aliases.some((alias) => normalizeFieldLabel(alias) === label);

const inputOwnLabel = (
  input: HTMLInputElement | HTMLTextAreaElement
): string => {
  const values: Array<string | null | undefined> = [
    input.getAttribute('aria-label'),
    input.getAttribute('placeholder'),
    input.getAttribute('title'),
  ];
  const id = input.getAttribute('id');
  if (id) {
    values.push(
      input.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`)
        ?.textContent
    );
  }
  values.push(input.closest('label')?.textContent);
  for (const value of values) {
    const normalized = normalizeFieldLabel(value);
    if (normalized) {
      return normalized;
    }
  }
  return '';
};

const citationInputs = (
  root: ParentNode
): Array<HTMLInputElement | HTMLTextAreaElement> =>
  Array.from(
    root.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
      'input.kix-citations-create-view-input, textarea.kix-citations-create-view-input, input, textarea'
    )
  ).filter(
    (input) =>
      input.type !== 'checkbox' &&
      input.type !== 'radio' &&
      isElementVisible(input)
  );

/**
 * Finds citation-form inputs by their visible labels. Google sometimes exposes
 * the label as aria-label/placeholder and sometimes as a sibling label node,
 * so direct metadata is tried before document-order association.
 */
export const findInputsByLabels = (
  root: ParentNode,
  aliases: string[]
): Array<HTMLInputElement | HTMLTextAreaElement> => {
  const inputs = citationInputs(root);
  const direct = inputs.filter((input) =>
    labelMatches(inputOwnLabel(input), aliases)
  );
  if (direct.length) {
    return direct;
  }

  const markers = Array.from(
    root.querySelectorAll<HTMLElement>(
      '.kix-citations-create-view-attribute-label, .appsDocsUiMaterialWizCommonLabelledcomponentsComponentLabel, label, input, textarea'
    )
  );
  const matches: Array<HTMLInputElement | HTMLTextAreaElement> = [];
  let currentLabel = '';
  for (const marker of markers) {
    if (
      marker instanceof HTMLInputElement ||
      marker instanceof HTMLTextAreaElement
    ) {
      if (
        marker.type !== 'checkbox' &&
        marker.type !== 'radio' &&
        currentLabel &&
        labelMatches(currentLabel, aliases)
      ) {
        matches.push(marker);
      }
      continue;
    }
    const label = normalizeFieldLabel(marker.textContent);
    if (label) {
      currentLabel = label;
    }
  }
  return matches;
};

export const firstInputByLabels = (
  root: ParentNode,
  aliases: string[]
): HTMLInputElement | HTMLTextAreaElement | null =>
  findInputsByLabels(root, aliases)[0] ?? null;
