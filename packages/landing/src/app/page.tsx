import type { Metadata, NextPage } from 'next';
import type { FC } from 'react';
import CTA from '@/components/molecules/CTA';
import Features from '@/components/molecules/Features';
import Hero from '@/components/molecules/Hero';
import SectionHead from '@/components/molecules/SectionHead';
import {
  PiArticle,
  PiBookOpen,
  PiGithubLogo,
  PiIdentificationCard,
  PiQuotes,
  PiShieldCheck,
  PiTextAlignLeft,
} from 'react-icons/pi';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const GITHUB = 'https://github.com/hieudoanm/companion.google.docs';
const EXTENSION = `${GITHUB}/tree/master/packages/extensions/browsers`;

const FEATURES = [
  {
    icon: PiIdentificationCard,
    title: 'DOI in, citation out',
    body: 'Paste a DOI or a doi.org link — 10.1000/xyz, https://doi.org/… — and the extension resolves it through the public Crossref API.',
  },
  {
    icon: PiQuotes,
    title: 'Fills the real citations tool',
    body: 'The extension drives Google Docs’ own Tools → Citations sidebar: source type, contributors, publisher, journal, pages, and dates — no copy-pasting field by field.',
  },
  {
    icon: PiArticle,
    title: 'MLA, APA, and Chicago',
    body: 'Picks your citation style in the sidebar and adapts to each style’s form — including the dedicated DOI field in APA and Chicago, and Standard number in MLA.',
  },
  {
    icon: PiBookOpen,
    title: 'Books, chapters, articles',
    body: 'Journal and proceedings articles, books, book sections, and newspaper articles are mapped to the right Google Docs source type, with corporate authors handled too.',
  },
  {
    icon: PiTextAlignLeft,
    title: 'Lorem ipsum at the cursor',
    body: 'Generate paragraphs, sentences, or words of placeholder text and insert them straight into the document — typed through the editor’s own input surface, with a clipboard fallback.',
  },
  {
    icon: PiShieldCheck,
    title: 'Minimal permissions, local-only',
    body: 'Runs only on docs.google.com, talks only to api.crossref.org. No analytics, no accounts, no remote code — open source, audit it yourself.',
  },
];

const STEPS = [
  {
    title: 'Copy a DOI',
    body: 'Grab the DOI from the paper, the publisher page, or a reference list — any shape works: bare DOI, doi.org URL, or a dx.doi.org link.',
    snippet: '10.1038/s41586-020-2649-2',
  },
  {
    title: 'Paste it in the panel',
    body: 'Click the extension’s panel inside your Google Doc (or the toolbar popup) and paste the DOI. The extension fetches metadata from Crossref.',
    snippet: 'api.crossref.org/works/{doi} → title, authors, journal…',
  },
  {
    title: 'Review and save',
    body: 'The citations sidebar opens with every field filled in. Check the result, press “Add citation source” — the source is in your bibliography.',
    snippet: 'Tools → Citations → Add citation source ✓',
  },
];

const StepCard: FC<{ step: (typeof STEPS)[number]; index: number }> = ({
  step,
  index,
}) => (
  <article className="card border-base-300 bg-base-100 rounded-2xl border p-6">
    <span className="text-accent mb-2 block font-mono text-sm font-semibold">
      {String(index + 1).padStart(2, '0')}
    </span>
    <h3 className="text-base-content m-0 mb-2 text-lg font-bold">
      {step.title}
    </h3>
    <p className="text-base-content/60 text-sm">{step.body}</p>
    <code className="border-base-300 bg-base-200 text-base-content/60 mt-4 block overflow-x-auto rounded-lg border px-3 py-2 font-mono text-xs">
      {step.snippet}
    </code>
  </article>
);

const DoiCard: FC = () => (
  <div className="border-base-300 bg-base-100 mx-auto w-full max-w-sm rounded-2xl border shadow-xl">
    <div className="border-base-300 flex items-center gap-4 border-b px-5 py-4">
      <div className="bg-primary/10 text-primary flex h-12 w-12 items-center justify-center rounded-lg">
        <PiQuotes className="h-6 w-6" />
      </div>
      <div className="min-w-0">
        <p className="text-base-content m-0 truncate text-base font-bold">
          Google Docs Companion
        </p>
        <p className="text-base-content/50 m-0 truncate font-mono text-xs">
          DOI → citation · ready
        </p>
      </div>
      <a
        href="/downloads/"
        className="text-primary ml-auto shrink-0 text-xs font-semibold">
        downloads ↗
      </a>
    </div>
    <div className="divide-base-300 divide-y">
      <div className="px-5 py-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-base-content/70 font-mono text-sm">
            10.1038/s41586-…
          </span>
          <span className="text-success text-sm font-semibold">✓ found</span>
        </div>
        <div className="bg-base-200 h-2 overflow-hidden rounded-full">
          <div className="bg-primary h-full w-full rounded-full" />
        </div>
        <p className="text-base-content/50 mt-1.5 mb-0 text-xs">
          Crossref metadata resolved
        </p>
      </div>
      <div className="px-5 py-3">
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-base-content/70 text-sm">
            Contributors · journal · pages
          </span>
          <span className="text-success text-sm font-semibold">filled</span>
        </div>
        <div className="bg-base-200 h-2 overflow-hidden rounded-full">
          <div className="bg-primary h-full w-5/6 rounded-full" />
        </div>
        <p className="text-base-content/50 mt-1.5 mb-0 text-xs">
          citations sidebar populated
        </p>
      </div>
      <div className="flex items-center gap-3 px-5 py-3">
        <PiArticle className="text-base-content/40 h-4 w-4" />
        <span className="text-base-content/70 text-sm">
          Runs inside Google Docs
        </span>
        <span className="text-success ml-auto text-xs font-semibold">
          MLA · APA · Chicago
        </span>
      </div>
    </div>
  </div>
);

const HomePage: NextPage = () => (
  <main>
    <Hero
      title="Cite any DOI in Google Docs, in seconds."
      description="Google Docs Companion is a free, open-source browser extension that turns a DOI into a complete citation source in the Google Docs citations tool — powered by Crossref metadata."
      primary={{ label: 'Download the extension', href: '/downloads/' }}
      secondary={{ label: 'View source', href: GITHUB, external: true }}
      stats={[
        { value: 'MV2 + MV3', label: 'manifest builds' },
        { value: '3', label: 'citation styles' },
        { value: 'MIT', label: 'open source' },
      ]}>
      <DoiCard />
    </Hero>

    <section id="features" className="bg-base-200 py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <Features
          title="What it does"
          description="One job, done well: DOI in, fully-filled citation source in the Google Docs citations sidebar."
          features={FEATURES}
        />
      </div>
    </section>

    <section id="how-it-works" className="py-20">
      <div className="mx-auto w-full max-w-6xl px-5">
        <SectionHead
          title="How it works"
          description="The extension reads public metadata from the Crossref API and types it into the same citations form you would fill by hand. Nothing is sent anywhere else."
        />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <StepCard key={step.title} step={step} index={i} />
          ))}
        </div>
      </div>
    </section>

    <section className="py-20">
      <div className="mx-auto w-full max-w-3xl px-5">
        <div className="card border-base-300 bg-base-100 rounded-2xl border p-6 text-center">
          <div className="bg-accent/10 text-accent mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg">
            <PiGithubLogo className="h-6 w-6" />
          </div>
          <h3 className="text-base-content m-0 mb-2 text-lg font-bold">
            Open source, hackable
          </h3>
          <p className="text-base-content/60 mx-auto mb-4 max-w-md text-sm">
            TypeScript end to end — content script, popup, Crossref client, and
            a sidebar automation layer with unit tests. Issues and pull requests
            welcome.
          </p>
          <a
            href={EXTENSION}
            target="_blank"
            rel="noreferrer"
            className="btn btn-outline btn-sm">
            Browse the source
          </a>
        </div>
      </div>
    </section>

    <CTA
      title="Stop typing citations by hand."
      description="Install Google Docs Companion and your next citation is a paste-and-review — not fifteen minutes of formatting."
      primary={{ label: 'Get the extension', href: '/downloads/' }}
      secondary={{ label: 'View source', href: GITHUB, external: true }}
    />
  </main>
);

export default HomePage;
