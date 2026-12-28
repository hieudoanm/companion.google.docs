import { describe, expect, it } from 'vitest';

import { clampCount, generateLorem, MAX_COUNT } from '../generate';

// Deterministic random source cycling through a fixed sequence.
const seeded = (values: number[]): (() => number) => {
  let index = 0;
  return () => {
    const value = values[index % values.length] ?? 0;
    index += 1;
    return value;
  };
};

const FIXED = seeded([0.1, 0.5, 0.9, 0.3, 0.7]);

describe('clampCount', () => {
  it('clamps to at least 1', () => {
    expect(clampCount(0)).toBe(1);
    expect(clampCount(-5)).toBe(1);
  });

  it('clamps to the maximum', () => {
    expect(clampCount(999)).toBe(MAX_COUNT);
  });

  it('rounds fractional counts', () => {
    expect(clampCount(2.6)).toBe(3);
  });

  it('handles non-finite input', () => {
    expect(clampCount(Number.NaN)).toBe(1);
    expect(clampCount(Number.POSITIVE_INFINITY)).toBe(1);
  });
});

describe('generateLorem — words', () => {
  it('produces the exact requested word count ending with a period', () => {
    const text = generateLorem(
      { unit: 'words', count: 12, startWithLorem: false },
      FIXED
    );
    const words = text.split(/\s+/);
    expect(words).toHaveLength(12);
    expect(text.endsWith('.')).toBe(true);
  });

  it('starts with the classic opening when requested', () => {
    const text = generateLorem(
      { unit: 'words', count: 20, startWithLorem: true },
      FIXED
    );
    expect(text.startsWith('Lorem ipsum dolor sit amet')).toBe(true);
  });

  it('strips trailing punctuation before the final period', () => {
    const text = generateLorem(
      { unit: 'words', count: 8, startWithLorem: false },
      FIXED
    );
    expect(text).not.toMatch(/[.,;:]\./);
  });
});

describe('generateLorem — sentences', () => {
  it('produces the requested number of sentences', () => {
    const text = generateLorem(
      { unit: 'sentences', count: 4, startWithLorem: false },
      FIXED
    );
    const sentences = text.split('.').filter((s) => s.trim().length > 0);
    expect(sentences).toHaveLength(4);
  });

  it('includes the classic opening as the first sentence', () => {
    const text = generateLorem(
      { unit: 'sentences', count: 3, startWithLorem: true },
      FIXED
    );
    expect(text.startsWith('Lorem ipsum dolor sit amet')).toBe(true);
    const sentences = text.split('.').filter((s) => s.trim().length > 0);
    expect(sentences).toHaveLength(3);
  });

  it('capitalizes each sentence', () => {
    const text = generateLorem(
      { unit: 'sentences', count: 5, startWithLorem: false },
      FIXED
    );
    for (const part of text.split('.').filter((s) => s.trim().length > 0)) {
      expect(part.trim().charAt(0)).toMatch(/[A-Z]/);
    }
  });
});

describe('generateLorem — paragraphs', () => {
  it('produces blank-line-separated paragraphs', () => {
    const text = generateLorem(
      { unit: 'paragraphs', count: 3, startWithLorem: false },
      FIXED
    );
    expect(text.split('\n\n')).toHaveLength(3);
  });

  it('prepends the classic opening into the first paragraph', () => {
    const text = generateLorem(
      { unit: 'paragraphs', count: 2, startWithLorem: true },
      FIXED
    );
    const paragraphs = text.split('\n\n');
    expect(paragraphs).toHaveLength(2);
    expect(paragraphs[0]?.startsWith('Lorem ipsum dolor sit amet')).toBe(true);
  });

  it('each generated paragraph has several sentences', () => {
    const text = generateLorem(
      { unit: 'paragraphs', count: 2, startWithLorem: false },
      FIXED
    );
    for (const para of text.split('\n\n')) {
      const sentences = para.split('.').filter((s) => s.trim().length > 0);
      expect(sentences.length).toBeGreaterThanOrEqual(4);
    }
  });
});

describe('generateLorem — general', () => {
  it('defaults to Math.random when no random source is given', () => {
    const text = generateLorem({
      unit: 'words',
      count: 10,
      startWithLorem: false,
    });
    expect(text.split(/\s+/)).toHaveLength(10);
  });

  it('is deterministic for a fixed random source', () => {
    const a = generateLorem(
      { unit: 'paragraphs', count: 2, startWithLorem: true },
      seeded([0.42])
    );
    const b = generateLorem(
      { unit: 'paragraphs', count: 2, startWithLorem: true },
      seeded([0.42])
    );
    expect(a).toBe(b);
  });
});
