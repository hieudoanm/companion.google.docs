import { describe, expect, it } from 'vitest';

import { DOC_SECTIONS, sectionLabel } from '../sections';

describe('sectionLabel', () => {
  it('returns the label for known sections', () => {
    expect(sectionLabel('getting-started')).toBe('Getting started');
    expect(sectionLabel('guides')).toBe('Guides');
    expect(sectionLabel('concepts')).toBe('Concepts');
  });

  it('falls back to the id for unknown sections', () => {
    expect(sectionLabel('unknown-section')).toBe('unknown-section');
  });

  it('declares the expected sections in order', () => {
    expect(DOC_SECTIONS.map((s) => s.id)).toEqual([
      'getting-started',
      'guides',
      'concepts',
    ]);
  });
});
