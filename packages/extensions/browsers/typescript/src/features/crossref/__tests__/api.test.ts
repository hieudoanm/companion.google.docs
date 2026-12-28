import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchCrossrefWork } from '../api';

const work = {
  type: ['journal-article'],
  title: ['A real article'],
  DOI: ['10.1000/xyz123'],
  'container-title': ['Journal of Tests'],
  author: [{ given: ['Ada'], family: ['Lovelace'] }],
  issued: { 'date-parts': [[2024, 5, 2]] },
};

const mockFetch = (init: {
  status?: number;
  body?: unknown;
  ok?: boolean;
}): void => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => ({
      status: init.status ?? 200,
      ok: init.ok ?? (init.status ?? 200) < 400,
      json: async () => init.body,
    }))
  );
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchCrossrefWork', () => {
  it('fetches and normalises a work', async () => {
    mockFetch({ body: { status: 'ok', message: work } });
    const source = await fetchCrossrefWork('10.1000/xyz123');
    expect(source.title).toBe('A real article');
    expect(source.sourceType).toBe('Journal article');
    expect(fetch).toHaveBeenCalledWith(
      'https://api.crossref.org/works/10.1000%2Fxyz123',
      expect.objectContaining({
        headers: expect.objectContaining({ Accept: 'application/json' }),
      })
    );
  });

  it('rejects input without a DOI before any network call', async () => {
    mockFetch({ body: {} });
    await expect(fetchCrossrefWork('not a doi')).rejects.toThrow(
      'Enter a valid DOI'
    );
    expect(fetch).not.toHaveBeenCalled();
  });

  it('reports a missing DOI on 404', async () => {
    mockFetch({ status: 404, ok: false, body: {} });
    await expect(fetchCrossrefWork('10.1000/missing')).rejects.toThrow(
      'Crossref could not find DOI 10.1000/missing.'
    );
  });

  it('reports other HTTP failures', async () => {
    mockFetch({ status: 503, ok: false, body: {} });
    await expect(fetchCrossrefWork('10.1000/xyz123')).rejects.toThrow(
      'Crossref request failed with HTTP 503.'
    );
  });

  it('rejects malformed responses', async () => {
    mockFetch({ body: { status: 'ok' } });
    await expect(fetchCrossrefWork('10.1000/xyz123')).rejects.toThrow(
      'Crossref returned an unexpected response.'
    );
  });
});
