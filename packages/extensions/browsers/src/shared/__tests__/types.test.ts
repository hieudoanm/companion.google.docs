import { describe, expect, it } from 'vitest';
import { isFetchDoiMessage } from '../types';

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
