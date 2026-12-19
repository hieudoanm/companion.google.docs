import { describe, expect, it } from 'vitest';
import type { CitationSource } from '../../shared/types';
import { citationFieldValues, personFields, splitGivenName } from './fields';

const source: CitationSource = {
  doi: '10.1000/test',
  title: 'Title',
  authors: [],
  containerTitle: 'Journal',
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

describe('citationFieldValues', () => {
  it('plans journal-article fields', () => {
    const fields = citationFieldValues(source);
    const labels = fields.map((field) => field.labels[0]);
    expect(labels).toEqual([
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
});

describe('name splitting', () => {
  it('splits multi-part given names', () => {
    expect(splitGivenName('Budi Ahmad')).toEqual({
      first: 'Budi',
      middle: 'Ahmad',
    });
  });

  it('uses literal names as family names for form entry', () => {
    expect(personFields({ literal: 'Example Consortium' }).last).toBe(
      'Example Consortium'
    );
  });
});
