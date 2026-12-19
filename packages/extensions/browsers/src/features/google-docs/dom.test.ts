import { beforeEach, describe, expect, it } from 'vitest';
import { findInputsByLabels, normalizeFieldLabel } from './dom';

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
