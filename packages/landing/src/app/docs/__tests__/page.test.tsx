import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/docs/',
  useSearchParams: () => new URLSearchParams(),
  notFound: vi.fn(() => {
    throw new Error('NEXT_NOT_FOUND');
  }),
}));

import DocsPage, {
  generateMetadata,
  generateStaticParams,
} from '../[[...slug]]/page';

describe('docs page', () => {
  it('generates a static param for every doc page', () => {
    const params = generateStaticParams();
    expect(params.length).toBeGreaterThan(3);
    expect(params).toContainEqual({ slug: [] });
    expect(params).toContainEqual({
      slug: ['getting-started', 'installation'],
    });
  });

  it('renders the docs index page', async () => {
    const jsx = await DocsPage({ params: Promise.resolve({ slug: [] }) });
    const html = renderToStaticMarkup(jsx);
    expect(html).toContain('Documentation');
    expect(html).toContain('Getting started');
  });

  it('renders a leaf doc page with prev/next navigation', async () => {
    const jsx = await DocsPage({
      params: Promise.resolve({ slug: ['getting-started', 'installation'] }),
    });
    const html = renderToStaticMarkup(jsx);
    expect(html).toContain('Documentation');
    expect(html).toContain('/docs/');
  });

  it('throws notFound for an unknown slug', async () => {
    await expect(
      DocsPage({ params: Promise.resolve({ slug: ['no-such-page'] }) })
    ).rejects.toThrow('NEXT_NOT_FOUND');
  });

  it('builds metadata from the doc text', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: ['getting-started', 'installation'] }),
    });
    expect(meta.title).toBeTruthy();
    expect(meta.alternates?.canonical).toBe(
      '/docs/getting-started/installation/'
    );
  });

  it('builds index metadata for the root docs page', async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ slug: [] }),
    });
    expect(meta.alternates?.canonical).toBe('/docs/');
  });
});
