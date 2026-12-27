import { describe, expect, it } from 'vitest';
import type { CitationSource } from '../../../shared/types';
import { citationFieldValues, personFields, splitGivenName } from '../fields';

const base: CitationSource = {
  doi: '10.1000/test',
  title: 'Title',
  authors: [],
  containerTitle: 'Journal',
  publisher: 'Publisher',
  year: '2024',
  month: '8',
  day: '1',
  volume: '12',
  issue: '2',
  pages: '20-35',
  crossrefType: 'journal-article',
  sourceType: 'Journal article',
  accessedBy: 'Website',
};

const labels = (source: CitationSource): string[] =>
  citationFieldValues(source).map((field) => field.labels[0] ?? '');

describe('citationFieldValues — journal articles', () => {
  it('plans journal-article fields', () => {
    expect(labels(base)).toEqual([
      'article title',
      'journal title',
      'volume',
      'issue',
      'pages',
      'published day',
      'published month',
      'published year',
      'doi',
      'website title',
      'url',
      'accessed day',
      'accessed month',
      'accessed year',
    ]);
  });

  it('marks required fields', () => {
    const fields = citationFieldValues(base);
    const required = fields
      .filter((field) => field.required)
      .map((field) => field.labels[0] ?? '');
    expect(required).toEqual([
      'article title',
      'journal title',
      'published year',
    ]);
  });

  it('falls back to the publisher for the website title', () => {
    const { containerTitle: _omit, ...noContainer } = base;
    void _omit;
    const fields = citationFieldValues(noContainer);
    const website = fields.find((field) => field.labels[0] === 'website title');
    expect(website?.value).toBe('Publisher');
  });

  it('uses the source URL when present', () => {
    const fields = citationFieldValues({
      ...base,
      url: 'https://example.com/article',
    });
    expect(fields.find((field) => field.labels[0] === 'url')?.value).toBe(
      'https://example.com/article'
    );
  });

  it('derives the URL from the DOI otherwise', () => {
    const fields = citationFieldValues(base);
    expect(fields.find((field) => field.labels[0] === 'url')?.value).toBe(
      'https://doi.org/10.1000/test'
    );
  });

  it('skips empty values', () => {
    const {
      volume: _v,
      issue: _i,
      pages: _p,
      month: _m,
      day: _d,
      ...sparse
    } = base;
    void [_v, _i, _p, _m, _d];
    const plan = labels(sparse);
    expect(plan).not.toContain('volume');
    expect(plan).not.toContain('issue');
    expect(plan).not.toContain('pages');
  });

  it('fills the accessed date from today', () => {
    const now = new Date();
    const fields = citationFieldValues(base);
    expect(fields.find((f) => f.labels[0] === 'accessed day')?.value).toBe(
      String(now.getDate())
    );
    expect(fields.find((f) => f.labels[0] === 'accessed month')?.value).toBe(
      String(now.getMonth() + 1)
    );
    expect(fields.find((f) => f.labels[0] === 'accessed year')?.value).toBe(
      String(now.getFullYear())
    );
  });
});

describe('citationFieldValues — other source types', () => {
  it('plans book fields', () => {
    const book: CitationSource = {
      ...base,
      sourceType: 'Book',
      crossrefType: 'book',
    };
    expect(labels(book)).toEqual([
      'article title',
      'publisher',
      'year',
      'doi',
      'url',
    ]);
  });

  it('plans book-section fields', () => {
    const section: CitationSource = {
      ...base,
      sourceType: 'Book section',
      crossrefType: 'book-chapter',
    };
    expect(labels(section)).toEqual([
      'article title',
      'book title',
      'publisher',
      'year',
      'pages',
      'doi',
      'url',
    ]);
  });

  it('plans newspaper-article fields', () => {
    const newspaper: CitationSource = {
      ...base,
      sourceType: 'Newspaper article',
      crossrefType: 'newspaper-article',
    };
    expect(labels(newspaper)).toEqual([
      'article title',
      'newspaper name',
      'year',
      'month',
      'day',
      'pages',
      'doi',
      'url',
    ]);
  });

  it('plans miscellaneous fields for unknown types', () => {
    const misc: CitationSource = {
      ...base,
      sourceType: 'Miscellaneous',
      crossrefType: 'report',
    };
    expect(labels(misc)).toEqual([
      'article title',
      'publisher',
      'year',
      'doi',
      'url',
    ]);
  });
});

describe('splitGivenName', () => {
  it('splits multi-part given names', () => {
    expect(splitGivenName('Budi Ahmad')).toEqual({
      first: 'Budi',
      middle: 'Ahmad',
    });
  });

  it('handles single names and undefined input', () => {
    expect(splitGivenName('Ada')).toEqual({ first: 'Ada', middle: '' });
    expect(splitGivenName(undefined)).toEqual({ first: '', middle: '' });
    expect(splitGivenName('  ')).toEqual({ first: '', middle: '' });
  });

  it('joins more than two parts into the middle name', () => {
    expect(splitGivenName('John Ronald Reuel')).toEqual({
      first: 'John',
      middle: 'Ronald Reuel',
    });
  });
});

describe('personFields', () => {
  it('uses literal names as family names for form entry', () => {
    expect(personFields({ literal: 'Example Consortium' })).toEqual({
      first: '',
      middle: '',
      last: 'Example Consortium',
    });
  });

  it('splits person names into first/middle/last', () => {
    expect(personFields({ given: 'Budi Ahmad', family: 'Santoso' })).toEqual({
      first: 'Budi',
      middle: 'Ahmad',
      last: 'Santoso',
    });
  });

  it('prefers the literal over given names when family is missing', () => {
    expect(personFields({ given: 'Ada', literal: 'Ada L' })).toEqual({
      first: '',
      middle: '',
      last: 'Ada L',
    });
  });

  it('handles empty contributors', () => {
    expect(personFields({})).toEqual({ first: '', middle: '', last: '' });
  });
});
