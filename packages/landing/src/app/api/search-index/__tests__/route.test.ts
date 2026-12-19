import { describe, expect, it } from 'vitest';

import { GET } from '../route';

describe('search index route', () => {
  it('returns an index entry for every doc page', async () => {
    const response = GET();
    const index = (await response.json()) as {
      slug: string;
      title: string;
      section: string;
      headings: string[];
      text: string;
    }[];
    expect(Array.isArray(index)).toBe(true);
    expect(index.length).toBeGreaterThan(3);
    for (const entry of index) {
      expect(entry.title).toBeTruthy();
      expect(Array.isArray(entry.headings)).toBe(true);
      expect(entry.text).toBeTruthy();
      expect(entry.text).not.toContain('<');
    }
    const slugs = index.map((e) => e.slug);
    expect(slugs).toContain('');
    expect(slugs).toContain('getting-started/installation');
  });
});
