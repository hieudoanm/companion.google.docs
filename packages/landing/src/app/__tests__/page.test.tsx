import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

import Home from '../page';

const html = renderToStaticMarkup(<Home />);

describe('home page', () => {
  it('renders the hero copy', () => {
    expect(html).toContain('Cite any DOI in Google Docs');
  });

  it('links to downloads', () => {
    expect(html).toContain('/downloads');
  });

  it('describes the Crossref-powered flow', () => {
    expect(html.toLowerCase()).toContain('crossref');
  });

  it('renders the hero stats', () => {
    expect(html).toContain('citation styles');
    expect(html).toContain('manifest builds');
  });

  it('explains how it works', () => {
    expect(html).toContain('How it works');
  });
});
