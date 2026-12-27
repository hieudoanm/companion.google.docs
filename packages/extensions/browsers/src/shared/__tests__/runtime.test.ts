import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fetchDoi, sendRuntimeMessage } from '../runtime';

const installChrome = (): {
  sendMessage: ReturnType<typeof vi.fn>;
  setLastError: (message: string | undefined) => void;
} => {
  let lastError: { message: string } | undefined;
  const sendMessage = vi.fn();
  vi.stubGlobal('chrome', {
    runtime: {
      sendMessage: (...args: unknown[]) => sendMessage(...args),
      get lastError() {
        return lastError;
      },
    },
  });
  return {
    sendMessage,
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

describe('fetchDoi', () => {
  it('wraps the input in a runtime message', async () => {
    chromeMock.sendMessage.mockImplementation(
      (_message: unknown, callback: (response: unknown) => void) =>
        callback({ ok: true, source: {} })
    );
    const response = await fetchDoi('10.1000/xyz');
    expect(response).toEqual({ ok: true, source: {} });
    expect(chromeMock.sendMessage).toHaveBeenCalledWith(
      { type: 'google-docs-companion:fetch-doi', input: '10.1000/xyz' },
      expect.any(Function)
    );
  });
});
