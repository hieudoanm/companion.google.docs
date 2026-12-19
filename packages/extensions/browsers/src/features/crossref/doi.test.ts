import { describe, expect, it } from 'vitest';
import { cleanDoi, doiUrl, extractDoi } from './doi';

describe('extractDoi', () => {
  it('accepts a bare DOI', () => {
    expect(extractDoi('10.1038/nature12373')).toBe('10.1038/nature12373');
  });

  it('accepts a doi.org URL', () => {
    expect(extractDoi('https://doi.org/10.1038/nature12373')).toBe(
      '10.1038/nature12373'
    );
  });

  it('accepts a legacy dx.doi.org URL', () => {
    expect(extractDoi('http://dx.doi.org/10.1000/xyz123')).toBe(
      '10.1000/xyz123'
    );
  });

  it('accepts a doi: prefix and surrounding whitespace', () => {
    expect(extractDoi('  doi:10.1145/3290605.3300861  ')).toBe(
      '10.1145/3290605.3300861'
    );
  });

  it('finds a DOI in pasted prose', () => {
    expect(extractDoi('see https://doi.org/10.5555/abc123 for details')).toBe(
      '10.5555/abc123'
    );
  });

  it('decodes percent-encoded DOI URLs', () => {
    expect(extractDoi('https://doi.org/10.1000%2Fxyz123')).toBe(
      '10.1000/xyz123'
    );
  });

  it('removes sentence punctuation', () => {
    expect(cleanDoi('10.1000/xyz123.')).toBe('10.1000/xyz123');
    expect(extractDoi('(10.1000/xyz123),')).toBe('10.1000/xyz123');
  });

  it('rejects non-DOI input', () => {
    expect(extractDoi('https://example.com/article')).toBeNull();
    expect(extractDoi('')).toBeNull();
  });
});

describe('doiUrl', () => {
  it('builds a resolver URL', () => {
    expect(doiUrl('10.1000/xyz 123')).toBe('https://doi.org/10.1000/xyz%20123');
  });
});
