import { describe, expect, it } from 'vitest';
import {
  isAddCitationMessage,
  isFetchDoiMessage,
  isInsertLoremMessage,
} from './types';

describe('isFetchDoiMessage', () => {
  it('accepts a well-formed fetch message', () => {
    expect(
      isFetchDoiMessage({
        type: 'google-docs-companion:fetch-doi',
        input: '10.1000/xyz',
      })
    ).toBe(true);
  });

  it('rejects malformed messages', () => {
    expect(isFetchDoiMessage(null)).toBe(false);
    expect(isFetchDoiMessage(undefined)).toBe(false);
    expect(isFetchDoiMessage('fetch-doi')).toBe(false);
    expect(isFetchDoiMessage({ type: 'google-docs-companion:fetch-doi' })).toBe(
      false
    );
    expect(
      isFetchDoiMessage({
        type: 'google-docs-companion:add-citation',
        input: 'x',
      })
    ).toBe(false);
  });
});

describe('isAddCitationMessage', () => {
  it('accepts a well-formed add-citation message', () => {
    expect(
      isAddCitationMessage({
        type: 'google-docs-companion:add-citation',
        source: { doi: '10.1000/xyz' },
        style: 'APA',
        reviewBeforeSave: true,
      })
    ).toBe(true);
  });

  it('rejects malformed messages', () => {
    expect(isAddCitationMessage(null)).toBe(false);
    expect(isAddCitationMessage({})).toBe(false);
    expect(
      isAddCitationMessage({
        type: 'google-docs-companion:add-citation',
        source: null,
      })
    ).toBe(false);
    expect(
      isAddCitationMessage({
        type: 'google-docs-companion:fetch-doi',
        source: {},
      })
    ).toBe(false);
  });
});

describe('isInsertLoremMessage', () => {
  it('accepts a well-formed insert-lorem message', () => {
    expect(
      isInsertLoremMessage({
        type: 'google-docs-companion:insert-lorem',
        unit: 'paragraphs',
        count: 3,
        startWithLorem: true,
      })
    ).toBe(true);
    expect(
      isInsertLoremMessage({
        type: 'google-docs-companion:insert-lorem',
        unit: 'sentences',
        count: 5,
        startWithLorem: false,
      })
    ).toBe(true);
    expect(
      isInsertLoremMessage({
        type: 'google-docs-companion:insert-lorem',
        unit: 'words',
        count: 100,
        startWithLorem: true,
      })
    ).toBe(true);
  });

  it('rejects malformed messages', () => {
    expect(isInsertLoremMessage(null)).toBe(false);
    expect(isInsertLoremMessage({})).toBe(false);
    expect(
      isInsertLoremMessage({
        type: 'google-docs-companion:insert-lorem',
        unit: 'books',
        count: 3,
      })
    ).toBe(false);
    expect(
      isInsertLoremMessage({
        type: 'google-docs-companion:insert-lorem',
        unit: 'words',
        count: '3',
      })
    ).toBe(false);
    expect(
      isInsertLoremMessage({
        type: 'google-docs-companion:add-citation',
        unit: 'words',
        count: 3,
      })
    ).toBe(false);
  });
});
