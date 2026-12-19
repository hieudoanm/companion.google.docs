import { describe, expect, it } from 'vitest';
import { normalizeCrossrefWork } from './normalize';

describe('normalizeCrossrefWork', () => {
  it('normalizes a journal article', () => {
    const source = normalizeCrossrefWork(
      {
        DOI: '10.1038/nature12373',
        type: 'journal-article',
        title: ['A <i>test</i> article'],
        'container-title': ['Nature'],
        author: [
          { given: 'Ada Lovelace', family: 'Example' },
          { name: 'Example Consortium' },
        ],
        publisher: 'Springer Nature',
        volume: '500',
        issue: '7465',
        page: '123-130',
        URL: 'https://doi.org/10.1038/nature12373',
        'published-print': { 'date-parts': [[2013, 8, 1]] },
      },
      '10.1038/nature12373'
    );

    expect(source).toMatchObject({
      doi: '10.1038/nature12373',
      title: 'A test article',
      containerTitle: 'Nature',
      publisher: 'Springer Nature',
      year: '2013',
      month: '8',
      day: '1',
      volume: '500',
      issue: '7465',
      pages: '123-130',
      sourceType: 'Journal article',
      accessedBy: 'Website',
    });
    expect(source.authors).toHaveLength(2);
  });

  it('prefers print dates and falls back for missing optional metadata', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'book',
        title: ['A book'],
        issued: { 'date-parts': [[2020]] },
      },
      '10.1000/book'
    );
    expect(source.sourceType).toBe('Book');
    expect(source.year).toBe('2020');
    expect(source.month).toBeUndefined();
    expect(source.authors).toEqual([]);
  });

  it('maps proceedings articles to journal articles for Google Docs', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'proceedings-article',
        title: ['A conference paper'],
        issued: { 'date-parts': [[2024]] },
      },
      '10.1000/conf'
    );
    expect(source.sourceType).toBe('Journal article');
  });

  it('decodes basic entities in metadata text', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['Tom &amp; Jerry&#x2019;s adventure'],
      },
      '10.1000/entities'
    );
    expect(source.title).toBe('Tom & Jerry’s adventure');
  });

  it('rejects works without a title', () => {
    expect(() =>
      normalizeCrossrefWork({ type: 'journal-article' }, '10.1000/missing')
    ).toThrow('without a title');
  });
});
