import { fetchCrossrefWork } from '../features/crossref/api';
import { createLogger } from '../shared/logger';
import { isFetchDoiMessage, type FetchDoiResponse } from '../shared/types';

const log = createLogger('background');

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'The Crossref lookup failed.';

const handleFetch = async (input: string): Promise<FetchDoiResponse> => {
  try {
    return { ok: true, source: await fetchCrossrefWork(input) };
  } catch (error) {
    log.warn('crossref lookup failed', error);
    return { ok: false, error: errorMessage(error) };
  }
};

chrome.runtime.onMessage.addListener((raw, _sender, sendResponse) => {
  if (!isFetchDoiMessage(raw)) {
    return false;
  }
  void handleFetch(raw.input).then(sendResponse);
  return true;
});
