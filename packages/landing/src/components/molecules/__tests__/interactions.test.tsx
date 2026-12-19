// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';

(
  globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

import DetailsAutoClose from '@/components/templates/DetailsAutoClose';
import Navbar from '../Navbar';
import ThemeToggle, {
  DARK_THEME,
  LIGHT_THEME,
  THEME_STORAGE_KEY,
} from '../ThemeToggle';

let container: HTMLDivElement;
let root: Root;
let cleanups: (() => Promise<void>)[] = [];

const mount = async (jsx: React.ReactElement): Promise<HTMLDivElement> => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  await act(async () => {
    root.render(jsx);
  });
  const c = container;
  const r = root;
  cleanups.push(async () => {
    await act(async () => {
      r.unmount();
    });
    c.remove();
  });
  return container;
};

afterEach(async () => {
  for (const cleanup of cleanups) {
    await cleanup();
  }
  cleanups = [];
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
});

describe('ThemeToggle', () => {
  it('toggles the theme on the document root and persists it', async () => {
    document.documentElement.setAttribute('data-theme', LIGHT_THEME);
    const el = await mount(<ThemeToggle />);
    const button = el.querySelector('button');
    expect(button).toBeTruthy();
    await act(async () => {
      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.documentElement.getAttribute('data-theme')).toBe(
      DARK_THEME
    );
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe(DARK_THEME);
    await act(async () => {
      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(document.documentElement.getAttribute('data-theme')).toBe(
      LIGHT_THEME
    );
  });

  it('uses the default className and accepts a custom one', async () => {
    const el = await mount(<ThemeToggle className="custom-class" />);
    expect(el.querySelector('button')?.className).toBe('custom-class');
  });
});

describe('Navbar interactions', () => {
  const navbar = (
    <Navbar
      name="Test"
      links={[{ href: '/downloads/', label: 'Downloads' }]}
      groups={[
        {
          label: 'Docs',
          items: [{ href: '/docs/guides/', label: 'Guides' }],
        },
      ]}
      githubUrl="https://github.com/example/repo"
    />
  );

  it('opens the dropdown to reveal group items', async () => {
    const el = await mount(navbar);
    const toggle = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Docs')
    );
    expect(toggle).toBeTruthy();
    expect(el.textContent).not.toContain('Guides');
    await act(async () => {
      toggle?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(el.textContent).toContain('Guides');
    await act(async () => {
      toggle?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(el.textContent).not.toContain('Guides');
  });

  it('closes the dropdown after navigating an item', async () => {
    const el = await mount(navbar);
    const toggle = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Docs')
    );
    await act(async () => {
      toggle?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    const item = Array.from(el.querySelectorAll('a')).find(
      (a) => a.textContent === 'Guides'
    );
    expect(item).toBeTruthy();
    await act(async () => {
      item?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(el.textContent).not.toContain('Guides');
  });
});

describe('DetailsAutoClose', () => {
  it('closes open details elements when clicking outside', async () => {
    const el = await mount(
      <DetailsAutoClose>
        <details open>
          <summary>menu</summary>
          <div>content</div>
        </details>
      </DetailsAutoClose>
    );
    const details = el.querySelector('details');
    expect(details?.hasAttribute('open')).toBe(true);
    await act(async () => {
      document.body.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(details?.hasAttribute('open')).toBe(false);
  });

  it('keeps details open when clicking inside', async () => {
    const el = await mount(
      <DetailsAutoClose>
        <details open>
          <summary>menu</summary>
          <div>content</div>
        </details>
      </DetailsAutoClose>
    );
    const details = el.querySelector('details');
    const inner = el.querySelector('details div');
    expect(inner).toBeTruthy();
    await act(async () => {
      inner?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(details?.hasAttribute('open')).toBe(true);
  });
});
