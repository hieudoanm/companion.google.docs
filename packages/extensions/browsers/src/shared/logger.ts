const prefix = (scope: string): string => `[google-docs-companion:${scope}]`;

export interface Logger {
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

export const createLogger = (scope: string): Logger => ({
  info: (...args: unknown[]) => console.debug(prefix(scope), ...args),
  warn: (...args: unknown[]) => console.warn(prefix(scope), ...args),
  error: (...args: unknown[]) => console.error(prefix(scope), ...args),
});
