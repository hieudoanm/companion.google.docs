import { afterEach, describe, expect, it, vi } from 'vitest';
import { createLogger } from '../logger';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('createLogger', () => {
  it('prefixes info messages and writes to console.debug', () => {
    const debug = vi.spyOn(console, 'debug').mockImplementation(() => {});
    createLogger('content').info('hello', 42);
    expect(debug).toHaveBeenCalledWith(
      '[google-docs-companion:content]',
      'hello',
      42
    );
  });

  it('prefixes warn messages', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    createLogger('background').warn('careful');
    expect(warn).toHaveBeenCalledWith(
      '[google-docs-companion:background]',
      'careful'
    );
  });

  it('prefixes error messages', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    createLogger('widget').error(new Error('boom'));
    expect(error).toHaveBeenCalledWith(
      '[google-docs-companion:widget]',
      expect.any(Error)
    );
  });
});
