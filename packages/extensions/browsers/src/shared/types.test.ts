import { describe, expect, it } from 'vitest';
import { isAddCitationMessage, isFetchDoiMessage } from './types';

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
