import { describe, expect, it } from 'vitest';
import { normalizeCrossrefWork } from '../normalize';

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

describe('normalizeCrossrefWork — additional coverage', () => {
  it('throws when the work has no title', () => {
    expect(() => normalizeCrossrefWork({ type: 'book' }, '10.1000/x')).toThrow(
      'Crossref returned a work without a title.'
    );
  });

  it('falls back to the input DOI when the record has none', () => {
    const source = normalizeCrossrefWork(
      { type: 'journal-article', title: ['T'] },
      '10.1000/fallback'
    );
    expect(source.doi).toBe('10.1000/fallback');
  });

  it('decodes named, decimal, and hex entities in titles', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['Fish &amp; &#65;&#x42; &quot;chips&quot;'],
      },
      '10.1000/x'
    );
    expect(source.title).toBe('Fish & AB "chips"');
  });

  it('leaves unknown and invalid entities untouched', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['a &bogus; &#xzz; &#999999999999; entity'],
      },
      '10.1000/x'
    );
    expect(source.title).toContain('&bogus;');
    expect(source.title).toContain('&#xzz;');
  });

  it('collapses whitespace and strips markup', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['  A <b>spaced</b>\n\n  out   title  '],
      },
      '10.1000/x'
    );
    expect(source.title).toBe('A spaced out title');
  });

  it('uses the date fallback chain print → online → published → issued', () => {
    const online = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        'published-online': { 'date-parts': [[2021, 3]] },
        published: { 'date-parts': [[2020]] },
        issued: { 'date-parts': [[2019]] },
      },
      '10.1000/x'
    );
    expect(online.year).toBe('2021');
    expect(online.month).toBe('3');

    const publishedOnly = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        published: { 'date-parts': [[2020, 6, 15]] },
        issued: { 'date-parts': [[2019]] },
      },
      '10.1000/x'
    );
    expect(publishedOnly.year).toBe('2020');
    expect(publishedOnly.day).toBe('15');

    const issuedOnly = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        issued: { 'date-parts': [[2019, 12]] },
      },
      '10.1000/x'
    );
    expect(issuedOnly.year).toBe('2019');
  });

  it('handles malformed date records', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        issued: { 'date-parts': ['not-an-array'] },
      },
      '10.1000/x'
    );
    expect(source.year).toBeUndefined();

    const nonArrayParts = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        issued: { 'date-parts': [[2022, 'not-a-number', null]] },
      },
      '10.1000/x'
    );
    expect(nonArrayParts.year).toBe('2022');
    expect(nonArrayParts.month).toBeUndefined();
  });

  it('maps every crossref type family', () => {
    const typeOf = (crossrefType: string) =>
      normalizeCrossrefWork({ type: crossrefType, title: ['T'] }, '10.1000/x')
        .sourceType;
    expect(typeOf('journal-article')).toBe('Journal article');
    expect(typeOf('proceedings-article')).toBe('Journal article');
    expect(typeOf('book')).toBe('Book');
    expect(typeOf('monograph')).toBe('Book');
    expect(typeOf('edited-book')).toBe('Book');
    expect(typeOf('reference-book')).toBe('Book');
    expect(typeOf('book-chapter')).toBe('Book section');
    expect(typeOf('book-section')).toBe('Book section');
    expect(typeOf('newspaper-article')).toBe('Newspaper article');
    expect(typeOf('report')).toBe('Miscellaneous');
    expect(typeOf('anything-else')).toBe('Miscellaneous');
  });

  it('skips contributors that are not records or have no names', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        author: [
          'not-a-record',
          42,
          {},
          { affiliation: 'only' },
          { given: 'Grace', family: 'Hopper' },
        ],
      },
      '10.1000/x'
    );
    expect(source.authors).toEqual([{ given: 'Grace', family: 'Hopper' }]);
  });

  it('accepts array-valued contributor name parts', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        author: [{ given: ['Ada'], family: ['Lovelace'], name: ['Ignored'] }],
      },
      '10.1000/x'
    );
    expect(source.authors[0]).toMatchObject({
      given: 'Ada',
      family: 'Lovelace',
      literal: 'Ignored',
    });
  });

  it('handles non-array author fields and missing optional metadata', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        author: 'not-an-array',
        'container-title': [],
        publisher: 42,
        volume: null,
      },
      '10.1000/x'
    );
    expect(source.authors).toEqual([]);
    expect(source.containerTitle).toBeUndefined();
    expect(source.publisher).toBeUndefined();
    expect(source.volume).toBeUndefined();
  });

  it('uses the first non-empty string in array fields', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['  ', 'Second title'],
        'container-title': ['', 'Journal B'],
      },
      '10.1000/x'
    );
    expect(source.title).toBe('Second title');
    expect(source.containerTitle).toBe('Journal B');
  });

  it('copies url, issue, pages when present', () => {
    const source = normalizeCrossrefWork(
      {
        type: 'journal-article',
        title: ['T'],
        URL: 'https://example.com/x',
        issue: '4',
        page: '1-9',
      },
      '10.1000/x'
    );
    expect(source.url).toBe('https://example.com/x');
    expect(source.issue).toBe('4');
    expect(source.pages).toBe('1-9');
  });

  it('handles unknown type values', () => {
    const source = normalizeCrossrefWork(
      { type: 42, title: ['T'] },
      '10.1000/x'
    );
    expect(source.crossrefType).toBe('unknown');
    expect(source.sourceType).toBe('Miscellaneous');
  });
});
