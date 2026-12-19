import type {
  AddCitationResponse,
  CompanionMessage,
  FetchDoiResponse,
  InsertLoremResponse,
} from './types';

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

export const sendTabMessage = <T>(
  tabId: number,
  message: CompanionMessage
): Promise<T> =>
  new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, message, (response: unknown) => {
      const error = lastRuntimeError();
      if (error) {
        reject(error);
        return;
      }
      resolve(response as T);
    });
  });

export const queryActiveTab = (): Promise<chrome.tabs.Tab | undefined> =>
  new Promise((resolve, reject) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const error = lastRuntimeError();
      if (error) {
        reject(error);
        return;
      }
      resolve(tabs[0]);
    });
  });

export const fetchDoi = (input: string): Promise<FetchDoiResponse> =>
  sendRuntimeMessage<FetchDoiResponse>({
    type: 'google-docs-companion:fetch-doi',
    input,
  });

export const sendCitationToTab = (
  tabId: number,
  message: Extract<
    CompanionMessage,
    { type: 'google-docs-companion:add-citation' }
  >
): Promise<AddCitationResponse> =>
  sendTabMessage<AddCitationResponse>(tabId, message);

export const sendLoremToTab = (
  tabId: number,
  message: Extract<
    CompanionMessage,
    { type: 'google-docs-companion:insert-lorem' }
  >
): Promise<InsertLoremResponse> =>
  sendTabMessage<InsertLoremResponse>(tabId, message);

export const isGoogleDocsDocumentUrl = (url: string | undefined): boolean => {
  if (!url) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return (
      parsed.hostname === 'docs.google.com' &&
      parsed.pathname.startsWith('/document/')
    );
  } catch {
    return false;
  }
};
