import { describe, expect, it } from 'vitest';

import { getDocPages } from '../docs';

const pages = getDocPages();

describe('getDocPages', () => {
  it('loads the docs overview at the empty slug', () => {
    const overview = pages.find((p) => p.slug === '');
    expect(overview).toBeDefined();
    expect(overview?.title).toBeTruthy();
    expect(overview?.html).toContain('<');
  });

  it('loads pages for every documented section', () => {
    const sections = new Set(pages.map((p) => p.section));
    expect(sections.has('getting-started')).toBe(true);
    expect(sections.has('guides')).toBe(true);
    expect(sections.has('concepts')).toBe(true);
  });

  it('strips the .md suffix and directories from slugs', () => {
    for (const page of pages) {
      expect(page.slug).not.toMatch(/\.md$/);
      expect(page.slug).not.toContain('README');
    }
  });

  it('renders markdown to HTML with heading ids', () => {
    const withToc = pages.find((p) => p.toc.length > 0);
    expect(withToc).toBeDefined();
    for (const heading of withToc?.toc ?? []) {
      expect(heading.id).toBeTruthy();
      expect(heading.level).toBeGreaterThanOrEqual(2);
      expect(heading.text).not.toContain('<');
      expect(withToc?.html).toContain(`id="${heading.id}"`);
    }
  });

  it('produces deduplicated heading ids', () => {
    for (const page of pages) {
      const ids = page.toc.map((h) => h.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('rewrites relative .md links to docs routes', () => {
    const linked = pages.find((p) => p.html.includes('href="/docs/'));
    expect(linked).toBeDefined();
    expect(linked?.html).not.toMatch(/href="[^"]*\.md"/);
  });

  it('extracts plain text for the search index', () => {
    for (const page of pages) {
      expect(page.text).toBeTruthy();
      expect(page.text).not.toContain('<');
      expect(page.text).not.toMatch(/\s{2,}/);
    }
  });

  it('sorts pages by frontmatter order', () => {
    const gettingStarted = pages.filter((p) => p.section === 'getting-started');
    expect(gettingStarted.length).toBeGreaterThan(1);
    expect(gettingStarted[0]?.slug).toBe('getting-started/quickstart');
  });

  it('marks every page with its top-level section', () => {
    for (const page of pages) {
      if (page.slug === '') {
        expect(page.section).toBe('');
      } else {
        expect(page.section).toBe(page.slug.split('/')[0]);
      }
    }
  });
});
