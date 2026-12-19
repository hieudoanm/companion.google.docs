import { renderToStaticMarkup } from 'react-dom/server';
import { PiBrowser } from 'react-icons/pi';
import { describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => '/downloads/',
  useSearchParams: () => new URLSearchParams(),
}));

import DownloadsTemplate from '../DownloadsTemplate';

describe('DownloadsTemplate', () => {
  it('merges platform variants behind one dropdown', () => {
    const html = renderToStaticMarkup(
      <DownloadsTemplate
        title="Downloads"
        sections={[
          {
            icon: PiBrowser,
            title: 'CLI',
            dropdown: true,
            cells: [
              {
                name: 'macOS (Silicon)',
                icon: PiBrowser,
                desc: 'Apple silicon build.',
                assets: [{ label: '.tar.gz', href: '/silicon.tar.gz' }],
              },
              {
                name: 'macOS (Intel)',
                icon: PiBrowser,
                desc: 'Intel build.',
                assets: [{ label: '.tar.gz', href: '/intel.tar.gz' }],
              },
            ],
          },
        ]}
      />
    );
    // merged into one macOS card with variant-prefixed duplicate labels
    expect(html).toContain('macOS');
    expect(html).toContain('Silicon .tar.gz');
    expect(html).toContain('Intel .tar.gz');
    expect(html).toContain('Apple silicon build. · Intel build.');
  });

  it('keeps distinct labels unprefixed when merging', () => {
    const html = renderToStaticMarkup(
      <DownloadsTemplate
        title="Downloads"
        sections={[
          {
            dropdown: true,
            cells: [
              {
                name: 'Linux (Debian)',
                icon: PiBrowser,
                desc: 'deb',
                assets: [{ label: '.deb', href: '/x.deb' }],
              },
              {
                name: 'Linux (RPM)',
                icon: PiBrowser,
                desc: 'rpm',
                assets: [{ label: '.rpm', href: '/x.rpm' }],
              },
            ],
          },
        ]}
      />
    );
    expect(html).toContain('.deb');
    expect(html).toContain('.rpm');
    expect(html).not.toContain('Debian .deb');
  });

  it('renders plain asset buttons without a dropdown', () => {
    const html = renderToStaticMarkup(
      <DownloadsTemplate
        title="Downloads"
        sections={[
          {
            cells: [
              {
                name: 'Chromium',
                icon: PiBrowser,
                desc: 'MV3',
                command: 'make build',
                guide: '/docs/guides/how-to-install-extension/',
                assets: [{ label: '.crx', href: '/x.crx' }],
              },
            ],
          },
        ]}
      />
    );
    expect(html).toContain('make build');
    expect(html).toContain('How to install');
    expect(html).not.toContain('<details');
  });

  it('renders plain buttons inside a dropdown section when plain is set', () => {
    const html = renderToStaticMarkup(
      <DownloadsTemplate
        title="Downloads"
        sections={[
          {
            dropdown: true,
            cells: [
              {
                name: 'Single',
                icon: PiBrowser,
                desc: 'one',
                plain: true,
                assets: [{ label: '.zip', href: '/x.zip' }],
              },
            ],
          },
        ]}
      />
    );
    expect(html).not.toContain('<details');
    expect(html).toContain('.zip');
  });

  it('omits sections whose cells have no assets', () => {
    const html = renderToStaticMarkup(
      <DownloadsTemplate
        title="Downloads"
        sections={[
          {
            title: 'Empty',
            cells: [
              { name: 'Nothing', icon: PiBrowser, desc: 'x', assets: [] },
            ],
          },
        ]}
      />
    );
    expect(html).not.toContain('Nothing');
  });

  it('renders panels with body, command, and raw content variants', () => {
    const html = renderToStaticMarkup(
      <DownloadsTemplate
        title="Downloads"
        tagline="tagline here"
        releaseUrl="https://example.com/releases"
        sections={[]}
        panels={[
          {
            title: 'From body',
            body: 'body text',
            command: 'curl example',
          },
          {
            title: 'Raw',
            content: <span>raw-content</span>,
          },
        ]}
      />
    );
    expect(html).toContain('tagline here');
    expect(html).toContain('latest release');
    expect(html).toContain('body text');
    expect(html).toContain('curl example');
    expect(html).toContain('raw-content');
  });

  it('renders without main wrapper when main is false', () => {
    const html = renderToStaticMarkup(
      <DownloadsTemplate title="t" sections={[]} main={false} />
    );
    expect(html).not.toContain('<main>');
  });

  it('renders children and untitled sections', () => {
    const html = renderToStaticMarkup(
      <DownloadsTemplate title="t" sections={[]}>
        <div>extra-child</div>
      </DownloadsTemplate>
    );
    expect(html).toContain('extra-child');
  });
});
