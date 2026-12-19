import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  fetchDoi,
  isGoogleDocsDocumentUrl,
  queryActiveTab,
  sendCitationToTab,
  sendRuntimeMessage,
  sendTabMessage,
} from './runtime';

const installChrome = (): {
  sendMessage: ReturnType<typeof vi.fn>;
  tabSendMessage: ReturnType<typeof vi.fn>;
  query: ReturnType<typeof vi.fn>;
  setLastError: (message: string | undefined) => void;
} => {
  let lastError: { message: string } | undefined;
  const sendMessage = vi.fn();
  const tabSendMessage = vi.fn();
  const query = vi.fn();
  vi.stubGlobal('chrome', {
    runtime: {
      sendMessage: (...args: unknown[]) => sendMessage(...args),
      get lastError() {
        return lastError;
      },
    },
    tabs: {
      sendMessage: (...args: unknown[]) => tabSendMessage(...args),
      query: (...args: unknown[]) => query(...args),
    },
  });
  return {
    sendMessage,
    tabSendMessage,
    query,
    setLastError: (message) => {
      lastError = message ? { message } : undefined;
    },
  };
};

let chromeMock: ReturnType<typeof installChrome>;

beforeEach(() => {
  chromeMock = installChrome();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('sendRuntimeMessage', () => {
  it('resolves with the response', async () => {
    chromeMock.sendMessage.mockImplementation(
      (_message: unknown, callback: (response: unknown) => void) =>
        callback({ ok: true })
    );
    await expect(
      sendRuntimeMessage({
        type: 'google-docs-companion:fetch-doi',
        input: 'x',
      })
    ).resolves.toEqual({ ok: true });
    expect(chromeMock.sendMessage).toHaveBeenCalledWith(
      { type: 'google-docs-companion:fetch-doi', input: 'x' },
      expect.any(Function)
    );
  });

  it('rejects when runtime.lastError is set', async () => {
    chromeMock.sendMessage.mockImplementation(
      (_message: unknown, callback: (response: unknown) => void) => {
        chromeMock.setLastError('no receiver');
        callback(undefined);
      }
    );
    await expect(
      sendRuntimeMessage({
        type: 'google-docs-companion:fetch-doi',
        input: 'x',
      })
    ).rejects.toThrow('no receiver');
  });
});

describe('sendTabMessage', () => {
  it('resolves with the tab response', async () => {
    chromeMock.tabSendMessage.mockImplementation(
      (_tab: number, _message: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, message: 'done' })
    );
    await expect(
      sendTabMessage(7, {
        type: 'google-docs-companion:add-citation',
      } as never)
    ).resolves.toEqual({ ok: true, message: 'done' });
    expect(chromeMock.tabSendMessage).toHaveBeenCalledWith(
      7,
      expect.anything(),
      expect.any(Function)
    );
  });

  it('rejects on lastError', async () => {
    chromeMock.tabSendMessage.mockImplementation(
      (_tab: number, _message: unknown, callback: (r: unknown) => void) => {
        chromeMock.setLastError('tab gone');
        callback(undefined);
      }
    );
    await expect(sendTabMessage(7, {} as never)).rejects.toThrow('tab gone');
  });
});

describe('queryActiveTab', () => {
  it('resolves with the first tab', async () => {
    chromeMock.query.mockImplementation(
      (_q: unknown, callback: (tabs: unknown[]) => void) =>
        callback([{ id: 3, url: 'https://docs.google.com/document/d/x/edit' }])
    );
    const tab = await queryActiveTab();
    expect(tab?.id).toBe(3);
  });

  it('resolves undefined when no tab matches', async () => {
    chromeMock.query.mockImplementation(
      (_q: unknown, callback: (tabs: unknown[]) => void) => callback([])
    );
    await expect(queryActiveTab()).resolves.toBeUndefined();
  });

  it('rejects on lastError', async () => {
    chromeMock.query.mockImplementation(
      (_q: unknown, callback: (tabs: unknown[]) => void) => {
        chromeMock.setLastError('no permission');
        callback([]);
      }
    );
    await expect(queryActiveTab()).rejects.toThrow('no permission');
  });
});

describe('fetchDoi / sendCitationToTab', () => {
  it('fetchDoi wraps the input in a runtime message', async () => {
    chromeMock.sendMessage.mockImplementation(
      (_m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, source: {} })
    );
    const response = await fetchDoi('10.1000/xyz');
    expect(response).toEqual({ ok: true, source: {} });
    expect(chromeMock.sendMessage).toHaveBeenCalledWith(
      { type: 'google-docs-companion:fetch-doi', input: '10.1000/xyz' },
      expect.any(Function)
    );
  });

  it('sendCitationToTab forwards the citation message', async () => {
    chromeMock.tabSendMessage.mockImplementation(
      (_t: number, _m: unknown, callback: (r: unknown) => void) =>
        callback({ ok: true, message: 'ok' })
    );
    const message = {
      type: 'google-docs-companion:add-citation',
      source: { doi: '10.1000/xyz' },
      style: 'APA',
      reviewBeforeSave: false,
    } as never;
    await expect(sendCitationToTab(11, message)).resolves.toEqual({
      ok: true,
      message: 'ok',
    });
  });
});

describe('isGoogleDocsDocumentUrl', () => {
  it('accepts document URLs', () => {
    expect(
      isGoogleDocsDocumentUrl('https://docs.google.com/document/d/abc/edit')
    ).toBe(true);
  });

  it('rejects other URLs', () => {
    expect(
      isGoogleDocsDocumentUrl('https://docs.google.com/spreadsheets/d/x')
    ).toBe(false);
    expect(isGoogleDocsDocumentUrl('https://example.com/document/d/x')).toBe(
      false
    );
    expect(isGoogleDocsDocumentUrl(undefined)).toBe(false);
    expect(isGoogleDocsDocumentUrl('not a url')).toBe(false);
  });
});
