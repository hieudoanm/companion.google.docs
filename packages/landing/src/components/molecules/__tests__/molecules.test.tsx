import { renderToStaticMarkup } from 'react-dom/server';
import { PiQuotes } from 'react-icons/pi';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}));

import CTA from '../CTA';
import Features from '../Features';
import Footer from '../Footer';
import Hero from '../Hero';
import Navbar from '../Navbar';
import SectionHead from '../SectionHead';
import Terminal from '../Terminal';

describe('shared molecules', () => {
  it('renders the Navbar with links', () => {
    const html = renderToStaticMarkup(
      <Navbar
        name="Google Docs Companion"
        links={[{ href: '/downloads/', label: 'Downloads' }]}
        groups={[
          {
            label: 'Docs',
            items: [{ href: '/docs/guides/', label: 'Guides' }],
          },
        ]}
        githubUrl="https://github.com/hieudoanm/companion.google.docs"
      />
    );
    expect(html).toContain('Google Docs Companion');
    expect(html).toContain('Downloads');
    expect(html).toContain('Docs');
  });

  it('renders the Hero with title, stats, and actions', () => {
    const html = renderToStaticMarkup(
      <Hero
        title="Citations from a DOI"
        description="Subtitle here"
        primary={{ href: '/downloads/', label: 'Install' }}
        secondary={{
          href: 'https://example.com',
          label: 'Source',
          external: true,
        }}
        stats={[{ value: '3', label: 'citation styles' }]}>
        <div>preview</div>
      </Hero>
    );
    expect(html).toContain('Citations from a DOI');
    expect(html).toContain('Install');
    expect(html).toContain('Source');
    expect(html).toContain('citation styles');
    expect(html).toContain('preview');
  });

  it('renders Hero hash links as plain anchors', () => {
    const html = renderToStaticMarkup(
      <Hero
        title="t"
        description="d"
        primary={{ href: '#features', label: 'Jump' }}
        stats={[]}
      />
    );
    expect(html).toContain('href="#features"');
  });

  it('renders Features entries', () => {
    const html = renderToStaticMarkup(
      <Features
        title="What it does"
        description="One job, done well"
        features={[
          {
            icon: PiQuotes,
            title: 'Crossref metadata',
            body: 'Fetches citation metadata',
          },
        ]}
      />
    );
    expect(html).toContain('Crossref metadata');
    expect(html).toContain('Fetches citation metadata');
  });

  it('renders the CTA with primary and secondary actions', () => {
    const html = renderToStaticMarkup(
      <CTA
        title="Get started"
        description="Add the extension"
        primary={{ href: '/downloads/', label: 'Download' }}
        secondary={{ href: '#top', label: 'Back to top' }}
      />
    );
    expect(html).toContain('Get started');
    expect(html).toContain('Download');
    expect(html).toContain('Back to top');
  });

  it('renders the Footer', () => {
    const html = renderToStaticMarkup(
      <Footer
        name="Google Docs Companion"
        tagline="Citations from a DOI"
        githubUrl="https://github.com/hieudoanm/companion.google.docs"
      />
    );
    expect(html).toContain('Google Docs Companion');
    expect(html).toContain('Citations from a DOI');
    expect(html).toContain('README');
  });

  it('renders SectionHead', () => {
    const html = renderToStaticMarkup(
      <SectionHead title="Features" description="What it does" />
    );
    expect(html).toContain('Features');
    expect(html).toContain('What it does');
  });

  it('renders Terminal lines with prompts and tokens', () => {
    const html = renderToStaticMarkup(
      <Terminal
        lines={[
          '$ curl -fsSL https://example.com/install.sh | sh',
          'plain output line',
          'Error: something failed',
        ]}
      />
    );
    expect(html).toContain('curl');
    expect(html).toContain('https://example.com/install.sh');
    expect(html).toContain('plain output line');
    expect(html).toContain('Error');
    expect(html).toContain('data-prefix="$"');
  });
});
