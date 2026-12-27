import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

type Listener = (
  message: unknown,
  sender: unknown,
  sendResponse: (response: unknown) => void
) => boolean;

let listener: Listener;
const work = {
  type: ['journal-article'],
  title: ['Fetched title'],
  DOI: ['10.1000/xyz123'],
  issued: { 'date-parts': [[2024]] },
};

const importBackground = async (): Promise<void> => {
  vi.resetModules();
  await import('../index');
};

beforeEach(() => {
  vi.stubGlobal('chrome', {
    runtime: {
      onMessage: {
        addListener: vi.fn((candidate: Listener) => {
          listener = candidate;
        }),
      },
    },
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('background message listener', () => {
  it('ignores unrelated messages', async () => {
    await importBackground();
    const sendResponse = vi.fn();
    expect(listener({ type: 'something-else' }, null, sendResponse)).toBe(
      false
    );
    expect(sendResponse).not.toHaveBeenCalled();
  });

  it('resolves a DOI into a citation source', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        status: 200,
        ok: true,
        json: async () => ({ status: 'ok', message: work }),
      }))
    );
    await importBackground();
    const sendResponse = vi.fn();
    expect(
      listener(
        { type: 'google-docs-companion:fetch-doi', input: '10.1000/xyz123' },
        null,
        sendResponse
      )
    ).toBe(true);
    await vi.waitFor(() => expect(sendResponse).toHaveBeenCalled());
    expect(sendResponse).toHaveBeenCalledWith({
      ok: true,
      source: expect.objectContaining({ title: 'Fetched title' }),
    });
  });

  it('returns the error message for an unresolvable DOI', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        status: 404,
        ok: false,
        json: async () => ({}),
      }))
    );
    await importBackground();
    const sendResponse = vi.fn();
    listener(
      { type: 'google-docs-companion:fetch-doi', input: '10.1000/missing' },
      null,
      sendResponse
    );
    await vi.waitFor(() => expect(sendResponse).toHaveBeenCalled());
    expect(sendResponse).toHaveBeenCalledWith({
      ok: false,
      error: 'Crossref could not find DOI 10.1000/missing.',
    });
  });

  it('returns a fallback error for non-Error failures', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        throw 'string failure';
      })
    );
    await importBackground();
    const sendResponse = vi.fn();
    listener(
      { type: 'google-docs-companion:fetch-doi', input: '10.1000/xyz123' },
      null,
      sendResponse
    );
    await vi.waitFor(() => expect(sendResponse).toHaveBeenCalled());
    expect(sendResponse).toHaveBeenCalledWith({
      ok: false,
      error: 'The Crossref lookup failed.',
    });
  });
});
