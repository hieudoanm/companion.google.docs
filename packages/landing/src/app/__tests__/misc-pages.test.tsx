import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

import ErrorPage from '../error';
import GlobalError from '../global-error';
import Loading from '../loading';
import NotFound from '../not-found';

describe('misc pages', () => {
  it('renders the not-found page', () => {
    const html = renderToStaticMarkup(<NotFound />);
    expect(html.length).toBeGreaterThan(0);
  });

  it('renders the loading fallback', () => {
    const html = renderToStaticMarkup(<Loading />);
    expect(html.length).toBeGreaterThan(0);
  });

  it('renders the global error page', () => {
    const html = renderToStaticMarkup(
      <GlobalError error={new Error('kaput')} reset={() => undefined} />
    );
    expect(html).toContain('Something went wrong');
    expect(html).toContain('kaput');
  });

  it('renders the error page with a retry action', () => {
    const html = renderToStaticMarkup(
      <ErrorPage error={new Error('boom')} reset={() => undefined} />
    );
    expect(html.length).toBeGreaterThan(0);
  });
});
