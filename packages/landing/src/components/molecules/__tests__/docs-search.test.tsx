// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push, replace: vi.fn() }),
  usePathname: () => '/docs/',
  useSearchParams: () => new URLSearchParams(),
}));

import DocsSearch from '../DocsSearch';

const INDEX = [
  {
    slug: '',
    title: 'Documentation',
    section: '',
    headings: ['Welcome'],
    text: 'Welcome to the Google Docs Companion documentation.',
  },
  {
    slug: 'getting-started/quickstart',
    title: 'Quickstart',
    section: 'getting-started',
    headings: ['Install the extension', 'Cite your first DOI'],
    text: 'Install the extension and cite your first DOI in a Google Doc.',
  },
  {
    slug: 'concepts/crossref-api',
    title: 'Crossref API',
    section: 'concepts',
    headings: ['Metadata lookup'],
    text: 'The extension queries the Crossref REST API for DOI metadata records.',
  },
];

let container: HTMLDivElement;
let root: Root;

const render = async (): Promise<void> => {
  await act(async () => {
    root.render(<DocsSearch />);
  });
};

const input = (): HTMLInputElement => {
  const el = container.querySelector('input[type="search"]');
  if (!el) throw new Error('missing search input');
  return el as HTMLInputElement;
};

const valueSetter = Object.getOwnPropertyDescriptor(
  HTMLInputElement.prototype,
  'value'
)?.set;

const type = async (value: string): Promise<void> => {
  const el = input();
  await act(async () => {
    valueSetter?.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
};

const press = async (key: string): Promise<void> => {
  await act(async () => {
    input().dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    );
  });
};

beforeEach(() => {
  push.mockClear();
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      ok: true,
      json: async () => INDEX,
    }))
  );
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  container.remove();
  vi.unstubAllGlobals();
});

describe('DocsSearch', () => {
  it('renders the search input', async () => {
    await render();
    expect(input().placeholder).toBe('Search docs…');
  });

  it('shows matching results after typing', async () => {
    await render();
    await type('crossref');
    const links = container.querySelectorAll('a');
    expect(links.length).toBeGreaterThan(0);
    expect(container.textContent).toContain('Crossref API');
  });

  it('shows an empty state when nothing matches', async () => {
    await render();
    await type('zzz-no-match-zzz');
    expect(container.textContent).toContain('No results for');
  });

  it('matches heading text with rank 1 results', async () => {
    await render();
    await type('cite your first');
    expect(container.textContent).toContain('Quickstart');
    expect(container.textContent).toContain('Cite your first DOI');
  });

  it('navigates with the keyboard and routes on Enter', async () => {
    await render();
    await type('crossref');
    await press('ArrowDown');
    await press('Enter');
    expect(push).toHaveBeenCalledWith('/docs/concepts/crossref-api/');
  });

  it('closes the panel on Escape', async () => {
    await render();
    await type('crossref');
    expect(container.querySelector('ul')).toBeTruthy();
    await press('Escape');
    expect(container.querySelector('ul')).toBeNull();
  });

  it('moves the active item up and down without going out of range', async () => {
    await render();
    await type('the');
    await press('ArrowDown');
    await press('ArrowDown');
    await press('ArrowDown');
    await press('ArrowUp');
    // no crash, panel still open
    expect(container.querySelector('ul')).toBeTruthy();
  });

  it('closes the panel when clicking outside', async () => {
    await render();
    await type('crossref');
    expect(container.querySelector('ul')).toBeTruthy();
    await act(async () => {
      document.body.dispatchEvent(
        new MouseEvent('mousedown', { bubbles: true })
      );
    });
    expect(container.querySelector('ul')).toBeNull();
  });

  it('handles a failed index fetch', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({ ok: false, status: 500, json: async () => [] }))
    );
    await render();
    await type('crossref');
    expect(container.textContent).toContain('No results for');
  });
});
