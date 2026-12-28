import { describe, expect, it } from 'vitest';
import type { CitationSource } from '../../../shared/types';
import { authorsSummary, contributorName, metadataSummary } from '../citation';

const base: CitationSource = {
  doi: '10.1000/test',
  title: 'A title',
  authors: [],
  crossrefType: 'journal-article',
  sourceType: 'Journal article',
  accessedBy: 'Website',
};

describe('contributorName', () => {
  it('prefers the literal corporation name', () => {
    expect(contributorName({ literal: 'World Health Organization' })).toBe(
      'World Health Organization'
    );
  });

  it('joins given and family names', () => {
    expect(contributorName({ given: 'Ada', family: 'Lovelace' })).toBe(
      'Ada Lovelace'
    );
  });

  it('handles family-only and given-only contributors', () => {
    expect(contributorName({ family: 'Plato' })).toBe('Plato');
    expect(contributorName({ given: 'Madonna' })).toBe('Madonna');
  });

  it('returns an empty string when nothing is set', () => {
    expect(contributorName({})).toBe('');
  });
});

describe('authorsSummary', () => {
  it('reports when no authors are listed', () => {
    expect(authorsSummary(base)).toBe('No authors listed');
  });

  it('lists up to three authors', () => {
    const source: CitationSource = {
      ...base,
      authors: [{ family: 'One' }, { family: 'Two' }, { family: 'Three' }],
    };
    expect(authorsSummary(source)).toBe('One, Two, Three');
  });

  it('collapses additional authors into a count suffix', () => {
    const source: CitationSource = {
      ...base,
      authors: [
        { family: 'One' },
        { family: 'Two' },
        { family: 'Three' },
        { family: 'Four' },
        { family: 'Five' },
      ],
    };
    expect(authorsSummary(source)).toBe('One, Two, Three +2');
  });
});

describe('metadataSummary', () => {
  it('joins the available journal metadata', () => {
    const source: CitationSource = {
      ...base,
      containerTitle: 'Nature',
      year: '2024',
      volume: '12',
      issue: '3',
      pages: '10-20',
    };
    expect(metadataSummary(source)).toBe(
      'Nature · 2024 · vol. 12 · issue 3 · pp. 10-20'
    );
  });

  it('skips missing parts', () => {
    const source: CitationSource = { ...base, year: '1999' };
    expect(metadataSummary(source)).toBe('1999');
  });

  it('returns an empty string when nothing is available', () => {
    expect(metadataSummary(base)).toBe('');
  });
});
