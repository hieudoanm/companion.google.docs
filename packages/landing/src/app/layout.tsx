import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { FC, ReactNode } from 'react';
import Footer from '@/components/molecules/Footer';
import Navbar from '@/components/molecules/Navbar';
import './globals.css';

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('googledocscompanion-theme');if(!t){t='googledocscompanion-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const inter = Inter({ subsets: ['latin'] });

const GITHUB = 'https://github.com/hieudoanm/companion.google.docs';
const BASE =
  process.env.NODE_ENV === 'production' ? '/companion.google.docs' : '';
// next/image with unoptimized does not apply basePath — mirror next.config.ts.
const LOGO =
  process.env.NODE_ENV === 'production'
    ? '/companion.google.docs/logo.svg'
    : '/logo.svg';

const NAV_LINKS = [
  { label: 'Downloads', href: '/downloads/' },
  { label: 'Docs', href: '/docs/' },
];

const DESCRIPTION =
  'Google Docs Companion — a free, open-source browser extension that fills the Google Docs citations tool from a DOI using Crossref metadata. Manifest V2 (Firefox) and V3 (Chromium) builds.';

export const metadata: Metadata = {
  metadataBase: new URL('https://hieudoanm.github.io/companion.google.docs/'),
  title: {
    default: 'Google Docs Companion',
    template: '%s — Google Docs Companion',
  },
  description: DESCRIPTION,
  keywords: [
    'google docs',
    'doi',
    'crossref',
    'citations',
    'bibliography',
    'browser extension',
    'manifest v3',
  ],
  authors: [{ name: 'Hieu Doan', url: 'https://hieudoanm.github.io' }],
  category: 'personal',
  openGraph: {
    siteName: 'Google Docs Companion',
    type: 'website',
    title: 'Google Docs Companion',
    description: DESCRIPTION,
    url: 'https://hieudoanm.github.io/companion.google.docs/',
    images: ['/og.png'],
  },
  twitter: { card: 'summary_large_image', images: ['/og.png'] },
  icons: {
    icon: [
      { url: `${BASE}/favicon.ico`, sizes: 'any' },
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
    ],
  },
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'Google Docs Companion',
      url: 'https://hieudoanm.github.io/companion.google.docs/',
      description: DESCRIPTION,
    },
    {
      '@type': 'WebApplication',
      name: 'Google Docs Companion',
      applicationCategory: 'BrowserApplication',
      operatingSystem: 'Chrome, Edge, Firefox',
      description:
        'Open-source browser extension that fills the Google Docs citations tool from a DOI using Crossref metadata.',
      codeRepository: 'https://github.com/hieudoanm/companion.google.docs',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

interface RootLayoutProps {
  children: ReactNode;
}

const RootLayout: FC<RootLayoutProps> = ({ children }) => (
  <html
    lang="en"
    data-theme="googledocscompanion-light"
    suppressHydrationWarning
    className={`scroll-smooth antialiased motion-reduce:scroll-auto ${inter.className}`}>
    <body
      suppressHydrationWarning
      className="bg-base-100 text-base-content m-0 flex min-h-dvh flex-col leading-relaxed">
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Navbar
        name="Google Docs Companion"
        logoSrc={LOGO}
        links={NAV_LINKS}
        githubUrl={GITHUB}
      />
      {children}
      <Footer
        name="Google Docs Companion"
        tagline="Google Docs Companion · MIT licensed"
        githubUrl={GITHUB}
      />
    </body>
  </html>
);

export default RootLayout;
