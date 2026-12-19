import type { Metadata } from 'next';
import type { FC } from 'react';
import {
  PiBrowser,
  PiCompass,
  PiGoogleChromeLogo,
  PiTerminal,
} from 'react-icons/pi';
import { FaFirefox } from 'react-icons/fa';

import DownloadsTemplate from '@/components/templates/DownloadsTemplate';
import type { DownloadCell } from '@/components/templates/DownloadsTemplate';

export const metadata: Metadata = {
  title: 'Downloads',
  description:
    'Download Google Docs Companion — the free, open-source browser extension that fills the Google Docs citations tool from a DOI using Crossref metadata.',
  alternates: { canonical: '/downloads/' },
};

const REPO = 'https://github.com/hieudoanm/companion.google.docs';
const RELEASES = `${REPO}/releases/latest/download`;
const RELEASE_PAGE = `${REPO}/releases/latest`;
const INSTALL_SH = `curl -fsSL ${REPO}/raw/master/scripts/install.sh | sh`;

const EXTENSIONS: DownloadCell[] = [
  {
    name: 'Chromium',
    icon: PiGoogleChromeLogo,
    desc: 'Chrome, Edge, Brave, Arc — Manifest V3 build.',
    assets: [
      { label: '.crx', href: `${RELEASES}/google-docs-companion-v3.crx` },
      { label: '.zip', href: `${RELEASES}/google-docs-companion-v3.zip` },
    ],
  },
  {
    name: 'Firefox',
    icon: FaFirefox,
    desc: 'Firefox and other WebExtensions-compatible browsers — Manifest V2 build.',
    assets: [
      { label: '.xpi', href: `${RELEASES}/google-docs-companion-v2.xpi` },
      { label: '.zip', href: `${RELEASES}/google-docs-companion-v2.zip` },
    ],
  },
  {
    name: 'Safari',
    icon: PiCompass,
    desc: 'Safari on macOS 13+ — native app wrapping the Manifest V3 build. Enable in Safari → Settings → Extensions.',
    assets: [
      { label: '.zip', href: `${RELEASES}/google-docs-companion-safari.zip` },
    ],
  },
];

const Downloads: FC = () => (
  <DownloadsTemplate
    title="Download Google Docs Companion"
    tagline="A free, open-source browser extension that turns a DOI into a complete citation source in the Google Docs citations tool — powered by Crossref."
    releaseUrl={RELEASE_PAGE}
    sections={[
      {
        icon: PiBrowser,
        title: 'Browsers Extensions',
        cells: EXTENSIONS,
        dropdown: true,
      },
    ]}
    panels={[
      {
        icon: PiTerminal,
        title: 'Install from source',
        content: (
          <>
            <p className="text-base-content/60 mb-4 text-sm">
              The extension installs straight from a release asset — no build
              step:
            </p>
            <pre className="bg-base-300 mb-4 overflow-x-auto rounded-lg p-4 font-mono text-sm">
              <code>{INSTALL_SH}</code>
            </pre>
            <p className="text-base-content/60 text-sm">
              To build locally instead, clone the repository and run{' '}
              <code>./scripts/install-local.sh --chrome</code> (or{' '}
              <code>--firefox</code>) — it packages the extension from your
              checkout and unpacks it for developer-mode loading.
            </p>
          </>
        ),
      },
    ]}
  />
);

export default Downloads;
