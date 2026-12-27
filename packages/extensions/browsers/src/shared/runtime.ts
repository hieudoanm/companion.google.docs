import type { CompanionMessage, FetchDoiResponse } from './types';

const lastRuntimeError = (): Error | null => {
  const lastError = chrome.runtime.lastError;
  return lastError ? new Error(lastError.message) : null;
};

export const sendRuntimeMessage = <T>(message: CompanionMessage): Promise<T> =>
  new Promise((resolve, reject) => {
    chrome.runtime.sendMessage(message, (response: unknown) => {
      const error = lastRuntimeError();
      if (error) {
        reject(error);
        return;
      }
      resolve(response as T);
    });
  });

export const fetchDoi = (input: string): Promise<FetchDoiResponse> =>
  sendRuntimeMessage<FetchDoiResponse>({
    type: 'google-docs-companion:fetch-doi',
    input,
  });
