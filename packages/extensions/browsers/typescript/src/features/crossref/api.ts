import { extractDoi } from './doi';
import { normalizeCrossrefWork, type CrossrefWork } from './normalize';
import type { CitationSource } from '../../shared/types';

interface CrossrefResponse {
  status?: unknown;
  message?: unknown;
}

export const fetchCrossrefWork = async (
  input: string
): Promise<CitationSource> => {
  const doi = extractDoi(input);
  if (!doi) {
    throw new Error('Enter a valid DOI or doi.org link.');
  }

  const response = await fetch(
    `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
    {
      headers: {
        Accept: 'application/json',
      },
    }
  );
  if (response.status === 404) {
    throw new Error(`Crossref could not find DOI ${doi}.`);
  }
  if (!response.ok) {
    throw new Error(`Crossref request failed with HTTP ${response.status}.`);
  }
  const body = (await response.json()) as CrossrefResponse;
  if (!body.message || typeof body.message !== 'object') {
    throw new Error('Crossref returned an unexpected response.');
  }
  return normalizeCrossrefWork(body.message as CrossrefWork, doi);
};
