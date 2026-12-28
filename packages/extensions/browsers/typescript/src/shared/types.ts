export type CitationStyle = 'current' | 'MLA' | 'APA' | 'Chicago Author-Date';

export type GoogleSourceType =
  | 'Journal article'
  | 'Book'
  | 'Book section'
  | 'Newspaper article'
  | 'Miscellaneous';

export interface Contributor {
  given?: string;
  family?: string;
  literal?: string;
}

export interface CitationSource {
  doi: string;
  title: string;
  authors: Contributor[];
  containerTitle?: string;
  publisher?: string;
  year?: string;
  month?: string;
  day?: string;
  volume?: string;
  issue?: string;
  pages?: string;
  url?: string;
  crossrefType: string;
  sourceType: GoogleSourceType;
  accessedBy: 'Website';
}

export interface FetchDoiMessage {
  type: 'google-docs-companion:fetch-doi';
  input: string;
}

export type LoremUnit = 'paragraphs' | 'sentences' | 'words';

export type CompanionMessage = FetchDoiMessage;

export type FetchDoiResponse =
  { ok: true; source: CitationSource } | { ok: false; error: string };

export const isFetchDoiMessage = (value: unknown): value is FetchDoiMessage =>
  typeof value === 'object' &&
  value !== null &&
  (value as { type?: unknown }).type === 'google-docs-companion:fetch-doi' &&
  typeof (value as { input?: unknown }).input === 'string';
