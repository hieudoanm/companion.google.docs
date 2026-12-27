import { beforeEach, describe, expect, it } from 'vitest';
import { findInputsByLabels, normalizeFieldLabel } from '../dom';

const rectList = (): DOMRectList =>
  [
    {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 100,
      bottom: 20,
      width: 100,
      height: 20,
      toJSON: () => ({}),
    },
  ] as unknown as DOMRectList;

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
    configurable: true,
    value: rectList,
  });
  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    configurable: true,
    value: () => {},
  });
});

describe('normalizeFieldLabel', () => {
  it('normalizes whitespace and recommended-field asterisks', () => {
    expect(normalizeFieldLabel('  Journal   name* ')).toBe('journal name');
    expect(normalizeFieldLabel('Article title (recommended)')).toBe(
      'article title'
    );
  });
});

describe('findInputsByLabels', () => {
  it('finds inputs by aria labels', () => {
    document.body.innerHTML = `
      <div id="form">
        <input class="kix-citations-create-view-input" aria-label="Title" />
        <input class="kix-citations-create-view-input" aria-label="Journal name" />
      </div>`;
    const form = document.getElementById('form');
    expect(form).not.toBeNull();
    expect(findInputsByLabels(form as ParentNode, ['title'])).toHaveLength(1);
    expect(
      findInputsByLabels(form as ParentNode, ['journal name'])
    ).toHaveLength(1);
  });

  it('finds repeated contributor inputs in document order', () => {
    document.body.innerHTML = `
      <div id="form">
        <input aria-label="First name" value="one" />
        <input aria-label="Middle" />
        <input aria-label="Last name" />
        <input aria-label="First name" value="two" />
        <input aria-label="Middle" />
        <input aria-label="Last name" />
      </div>`;
    const form = document.getElementById('form') as ParentNode;
    const first = findInputsByLabels(form, ['first name']);
    expect(first).toHaveLength(2);
    expect((first[0] as HTMLInputElement).value).toBe('one');
    expect((first[1] as HTMLInputElement).value).toBe('two');
  });

  it('associates visible labels with following inputs', () => {
    document.body.innerHTML = `
      <div id="form">
        <div class="kix-citations-create-view-attribute-label">Title*</div>
        <input class="kix-citations-create-view-input" />
        <div class="kix-citations-create-view-attribute-label">Year*</div>
        <input class="kix-citations-create-view-input" />
      </div>`;
    const form = document.getElementById('form') as ParentNode;
    expect(findInputsByLabels(form, ['title'])).toHaveLength(1);
    expect(findInputsByLabels(form, ['year'])).toHaveLength(1);
  });
});

describe('normalizeUiText — additional coverage', () => {
  it('collapses whitespace, trims, and lowercases', async () => {
    const { normalizeUiText } = await import('../dom');
    expect(normalizeUiText('  Journal   Name ')).toBe('journal name');
    expect(normalizeUiText(null)).toBe('');
    expect(normalizeUiText(undefined)).toBe('');
  });

  it('strips (required) suffixes too', () => {
    expect(normalizeFieldLabel('Title (required)')).toBe('title');
  });
});

describe('isElementVisible', () => {
  it('treats elements with client rects as visible', async () => {
    const { isElementVisible } = await import('../dom');
    document.body.innerHTML = '<div id="x">hi</div>';
    expect(isElementVisible(document.getElementById('x') as Element)).toBe(
      true
    );
  });

  it('treats aria-hidden subtrees as hidden', async () => {
    const { isElementVisible } = await import('../dom');
    document.body.innerHTML = '<div id="x" aria-hidden="true">hi</div>';
    expect(isElementVisible(document.getElementById('x') as Element)).toBe(
      false
    );
  });

  it('treats display:none as hidden', async () => {
    const { isElementVisible } = await import('../dom');
    document.body.innerHTML = '<div id="x" style="display:none">hi</div>';
    expect(isElementVisible(document.getElementById('x') as Element)).toBe(
      false
    );
  });

  it('treats visibility:hidden as hidden', async () => {
    const { isElementVisible } = await import('../dom');
    document.body.innerHTML = '<div id="x" style="visibility:hidden">hi</div>';
    expect(isElementVisible(document.getElementById('x') as Element)).toBe(
      false
    );
  });

  it('treats elements without client rects as hidden', async () => {
    const { isElementVisible } = await import('../dom');
    Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
      configurable: true,
      value: () => [] as unknown as DOMRectList,
    });
    document.body.innerHTML = '<div id="x">hi</div>';
    expect(isElementVisible(document.getElementById('x') as Element)).toBe(
      false
    );
  });
});

describe('waitFor', () => {
  it('resolves as soon as the probe returns a value', async () => {
    const { waitFor } = await import('../dom');
    let attempts = 0;
    const value = await waitFor(
      () => {
        attempts += 1;
        return attempts >= 3 ? 'ready' : null;
      },
      1000,
      5
    );
    expect(value).toBe('ready');
    expect(attempts).toBe(3);
  });

  it('resolves for undefined-then-value probes', async () => {
    const { waitFor } = await import('../dom');
    let first = true;
    const value = await waitFor(
      () => {
        if (first) {
          first = false;
          return undefined;
        }
        return 42;
      },
      1000,
      5
    );
    expect(value).toBe(42);
  });

  it('times out with a descriptive error', async () => {
    const { waitFor } = await import('../dom');
    await expect(
      waitFor(() => null, 30, 5, 'the citations menu')
    ).rejects.toThrow('Timed out waiting for the citations menu.');
  });
});

describe('clickElement', () => {
  it('emits mousedown/mouseup/click with pointer coordinates', async () => {
    const { clickElement } = await import('../dom');
    document.body.innerHTML = '<button id="b"><span>inner</span></button>';
    const button = document.getElementById('b') as HTMLElement;
    Object.defineProperty(HTMLElement.prototype, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({
        left: 10,
        top: 20,
        width: 100,
        height: 40,
        right: 110,
        bottom: 60,
        x: 10,
        y: 20,
        toJSON: () => ({}),
      }),
    });
    const events: string[] = [];
    for (const type of ['mousedown', 'mouseup', 'click']) {
      button.addEventListener(type, (event) => {
        const mouse = event as MouseEvent;
        events.push(`${type}@${mouse.clientX},${mouse.clientY}`);
      });
    }
    await clickElement(button);
    // the click target is the deepest visible leaf (the span), but events
    // bubble to the button listener either way
    expect(events).toHaveLength(3);
    expect(events[0]).toMatch(/^mousedown@60,40$/);
    expect(events[1]).toMatch(/^mouseup@60,40$/);
    expect(events[2]).toMatch(/^click@60,40$/);
  }, 10000);
});

describe('findClickableByText', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
      configurable: true,
      value: rectList,
    });
  });

  it('prefers interactive elements with exact text', async () => {
    const { findClickableByText } = await import('../dom');
    document.body.innerHTML = `
      <div><button id="target">Tools</button></div>
      <div><span>Tools</span></div>`;
    const found = findClickableByText(document.body, 'Tools');
    expect(found?.id).toBe('target');
  });

  it('supports prefix and contains matching', async () => {
    const { findClickableByText } = await import('../dom');
    document.body.innerHTML = `<button id="a">Citations and more</button>`;
    expect(findClickableByText(document.body, 'Citations', 'prefix')?.id).toBe(
      'a'
    );
    expect(findClickableByText(document.body, 'and', 'contains')?.id).toBe('a');
    expect(findClickableByText(document.body, 'and', 'exact')).toBeNull();
  });

  it('lifts text nodes to their interactive ancestor', async () => {
    const { findClickableByText } = await import('../dom');
    document.body.innerHTML = `<li role="menuitem" id="m"><span class="x">Citations</span></li>`;
    const span = document.querySelector('.x') as HTMLElement;
    Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
      configurable: true,
      value: rectList,
    });
    void span;
    const found = findClickableByText(document.body, 'Citations');
    expect(found?.id).toBe('m');
  });

  it('falls back to plain text candidates', async () => {
    const { findClickableByText } = await import('../dom');
    document.body.innerHTML = `<div id="plain">Just text here</div>`;
    expect(findClickableByText(document.body, 'Just text here')?.id).toBe(
      'plain'
    );
  });

  it('returns null when nothing matches', async () => {
    const { findClickableByText } = await import('../dom');
    document.body.innerHTML = '<div>unrelated</div>';
    expect(findClickableByText(document.body, 'Nope')).toBeNull();
  });
});

describe('findLabeledCombobox', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
      configurable: true,
      value: rectList,
    });
  });

  it('finds comboboxes by direct aria-label', async () => {
    const { findLabeledCombobox } = await import('../dom');
    document.body.innerHTML = `<div role="combobox" id="c" aria-label="Citation style"></div>`;
    expect(findLabeledCombobox(document.body, 'Citation style')?.id).toBe('c');
  });

  it('finds comboboxes by their labelled-component wrapper', async () => {
    const { findLabeledCombobox } = await import('../dom');
    document.body.innerHTML = `
      <div class="appsDocsUiMaterialWizCommonLabelledcomponentsLabelledComponent">
        <div class="appsDocsUiMaterialWizCommonLabelledcomponentsComponentLabel">Source type</div>
        <div role="combobox" id="c2"></div>
      </div>`;
    expect(findLabeledCombobox(document.body, 'source type')?.id).toBe('c2');
  });

  it('returns null when no combobox matches', async () => {
    const { findLabeledCombobox } = await import('../dom');
    document.body.innerHTML = `<div role="combobox" aria-label="Other"></div>`;
    expect(findLabeledCombobox(document.body, 'Citation style')).toBeNull();
    expect(findLabeledCombobox(document.body, 'anything')).toBeNull();
  });
});

describe('fillInput', () => {
  it('sets the value through the prototype setter and fires events', async () => {
    const { fillInput } = await import('../dom');
    document.body.innerHTML = '<input id="i" />';
    const input = document.getElementById('i') as HTMLInputElement;
    const seen: string[] = [];
    input.addEventListener('input', () => seen.push('input'));
    input.addEventListener('change', () => seen.push('change'));
    fillInput(input, 'hello');
    expect(input.value).toBe('hello');
    expect(seen).toEqual(['input', 'change']);
  });

  it('fills textareas', async () => {
    const { fillInput } = await import('../dom');
    document.body.innerHTML = '<textarea id="t"></textarea>';
    const area = document.getElementById('t') as HTMLTextAreaElement;
    fillInput(area, 'multiline');
    expect(area.value).toBe('multiline');
  });
});

describe('findInputsByLabels — additional coverage', () => {
  beforeEach(() => {
    Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
      configurable: true,
      value: rectList,
    });
  });

  it('matches inputs by placeholder and title attributes', () => {
    document.body.innerHTML = `
      <div id="f">
        <input placeholder="Publisher" id="p" />
        <input title="Year of publication" id="y" />
      </div>`;
    const form = document.getElementById('f') as ParentNode;
    expect(findInputsByLabels(form, ['publisher'])).toHaveLength(1);
    expect(findInputsByLabels(form, ['year of publication'])).toHaveLength(1);
  });

  it('matches inputs by label[for] and wrapping label', () => {
    document.body.innerHTML = `
      <div id="f">
        <label for="x1">Volume</label><input id="x1" />
        <label>Issue <input id="x2" /></label>
      </div>`;
    const form = document.getElementById('f') as ParentNode;
    expect(findInputsByLabels(form, ['volume'])).toHaveLength(1);
    expect(findInputsByLabels(form, ['issue'])).toHaveLength(1);
  });

  it('ignores checkbox and radio inputs', () => {
    document.body.innerHTML = `
      <div id="f">
        <input type="checkbox" aria-label="Corporation" />
        <input type="radio" aria-label="Corporation" />
      </div>`;
    const form = document.getElementById('f') as ParentNode;
    expect(findInputsByLabels(form, ['corporation'])).toHaveLength(0);
  });
});

describe('firstInputByLabels', () => {
  it('returns the first match or null', async () => {
    const { firstInputByLabels } = await import('../dom');
    Object.defineProperty(HTMLElement.prototype, 'getClientRects', {
      configurable: true,
      value: rectList,
    });
    document.body.innerHTML = `
      <input aria-label="First name" value="a" />
      <input aria-label="First name" value="b" />`;
    const first = firstInputByLabels(document.body, ['first name']);
    expect((first as HTMLInputElement).value).toBe('a');
    expect(firstInputByLabels(document.body, ['missing'])).toBeNull();
  });
});
