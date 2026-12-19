import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('next/font/google', () => ({
  Inter: () => ({ className: 'inter-mock' }),
}));

import Layout, { metadata } from '../layout';

describe('root layout', () => {
  it('renders the navbar, children, and footer', () => {
    const html = renderToStaticMarkup(
      <Layout>
        <div>page-content</div>
      </Layout>
    );
    expect(html).toContain('page-content');
    expect(html).toContain('Google Docs Companion');
    expect(html).toContain('googledocscompanion-theme');
  });

  it('exposes metadata for the site', () => {
    expect(metadata.title).toBeTruthy();
    expect(metadata.description).toContain('Crossref');
  });
});
