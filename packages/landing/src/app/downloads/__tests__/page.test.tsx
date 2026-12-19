import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import Downloads from '../page';

const html = renderToStaticMarkup(<Downloads />);

describe('downloads page', () => {
  it('links the MV3 Chromium artifacts', () => {
    expect(html).toContain('google-docs-companion-v3.crx');
    expect(html).toContain('google-docs-companion-v3.zip');
  });

  it('links the MV2 Firefox artifacts', () => {
    expect(html).toContain('google-docs-companion-v2.xpi');
    expect(html).toContain('google-docs-companion-v2.zip');
  });

  it('links the Safari artifact', () => {
    expect(html).toContain('google-docs-companion-safari.zip');
  });

  it('points at the latest release', () => {
    expect(html).toContain(
      'https://github.com/hieudoanm/companion.google.docs/releases/latest'
    );
  });

  it('includes the install script one-liner', () => {
    expect(html).toContain('install.sh');
  });
});
