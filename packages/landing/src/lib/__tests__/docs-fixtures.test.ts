import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

/**
 * docs.ts resolves its content tree from process.cwd() at import time, so
 * these tests build a fixture tree in a temp dir, chdir into it, and import
 * the module fresh.
 */

let root: string;
let originalCwd: string;
// eslint-disable-next-line @typescript-eslint/consistent-type-imports
let docs: typeof import('../docs');

const write = (rel: string, content: string): void => {
  const full = path.join(root, 'docs', rel);
  mkdirSync(path.dirname(full), { recursive: true });
  writeFileSync(full, content);
};

beforeAll(async () => {
  originalCwd = process.cwd();
  root = mkdtempSync(path.join(tmpdir(), 'gdc-docs-test-'));

  write(
    'README.md',
    `---
title: Overview
order: 1
---

# Overview

Welcome to the docs. [Escaped link](../outside.md) and [deep escape](../../../etc/passwd.md).

## Section One {#custom-id}

## Section One

## Entities

Ampersand &amp; quotes &quot; apos &#39; nbsp&nbsp;here.

> [!NOTE]
> A note alert body.

> [!WARNING]
> A warning body.

> [!TIP]
> A tip body.

> [!IMPORTANT]
> An important body.

> [!CAUTION]
> A caution body.

> A plain blockquote, no alert.

[Internal link](spec/page.md) and [anchor link](spec/page.md#frag).
`
  );

  write(
    'spec/README.md',
    `---
title: Spec Section
order: 2
---

# Spec Section

Section index [relative](page.md) and [parent](../README.md).
`
  );

  write(
    'spec/page.md',
    `No frontmatter here.

# Title From Heading

Body text with a [link](other.md).
`
  );

  write(
    'spec/no-heading.md',
    `---
order: 3
---

Just some text, no headings at all.
`
  );

  write('spec/empty.md', '');

  process.chdir(root);
  vi.resetModules();
  docs = await import('../docs');
});

afterAll(() => {
  process.chdir(originalCwd);
  rmSync(root, { recursive: true, force: true });
});

describe('getDocPages with fixture tree', () => {
  it('rewrites links escaping the tree to repo blob URLs', () => {
    const overview = docs.getDocPages().find((p) => p.slug === '');
    expect(overview?.html).toContain(
      'https://github.com/hieudoanm/companion.google.docs/blob/master/outside'
    );
    expect(overview?.html).toContain('/blob/master/etc/passwd');
  });

  it('strips custom {#id} syntax and uses it as the anchor', () => {
    const overview = docs.getDocPages().find((p) => p.slug === '');
    expect(overview?.html).not.toContain('{#custom-id}');
  });

  it('deduplicates repeated heading slugs', () => {
    const overview = docs.getDocPages().find((p) => p.slug === '');
    const ids = overview?.toc.map((h) => h.id) ?? [];
    expect(ids).toContain('section-one');
    expect(ids).toContain('section-one-1');
  });

  it('decodes entities in the plain-text extraction', () => {
    const overview = docs.getDocPages().find((p) => p.slug === '');
    expect(overview?.text).toContain('&');
    expect(overview?.text).not.toContain('&amp;');
    expect(overview?.text).not.toContain('&nbsp;');
  });

  it('converts alert blockquotes into styled asides', () => {
    const overview = docs.getDocPages().find((p) => p.slug === '');
    expect(overview?.html).toContain('border-l-info');
    expect(overview?.html).toContain('border-l-warning');
    expect(overview?.html).toContain('border-l-success');
    expect(overview?.html).toContain('border-l-secondary');
    expect(overview?.html).toContain('border-l-error');
    expect(overview?.html).toContain('<aside');
  });

  it('leaves plain blockquotes untouched', () => {
    const overview = docs.getDocPages().find((p) => p.slug === '');
    expect(overview?.html).toContain('<blockquote>');
  });

  it('rewrites internal .md links to docs routes and keeps anchors', () => {
    const overview = docs.getDocPages().find((p) => p.slug === '');
    expect(overview?.html).toContain('href="/docs/spec/page/"');
    expect(overview?.html).toContain('href="/docs/spec/page/#frag"');
  });

  it('resolves parent-relative links from the root', () => {
    const section = docs.getDocPages().find((p) => p.slug === 'spec');
    expect(section?.html).toContain('href="/docs/spec/page/"');
  });

  it('maps directory READMEs to the directory slug', () => {
    const section = docs.getDocPages().find((p) => p.slug === 'spec');
    expect(section?.title).toBe('Spec Section');
    expect(section?.section).toBe('spec');
  });

  it('falls back to the first heading for pages without frontmatter', () => {
    const page = docs.getDocPages().find((p) => p.slug === 'spec/page');
    expect(page?.title).toBe('Title From Heading');
  });

  it('falls back to the file name when no heading exists', () => {
    const page = docs.getDocPages().find((p) => p.slug === 'spec/no-heading');
    expect(page?.title).toBe('spec/no-heading.md');
  });

  it('handles empty markdown files', () => {
    const page = docs.getDocPages().find((p) => p.slug === 'spec/empty');
    expect(page).toBeDefined();
  });

  it('excludes h1 headings from the toc', () => {
    const page = docs.getDocPages().find((p) => p.slug === 'spec/page');
    for (const heading of page?.toc ?? []) {
      expect(heading.level).toBeGreaterThanOrEqual(2);
    }
  });

  it('sorts frontmatter-ordered pages before unordered ones', () => {
    const pages = docs.getDocPages();
    expect(pages[0]?.slug).toBe('');
  });
});
