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

export interface AddCitationMessage {
  type: 'google-docs-companion:add-citation';
  source: CitationSource;
  style: CitationStyle;
  reviewBeforeSave: boolean;
}

export type LoremUnit = 'paragraphs' | 'sentences' | 'words';

export interface InsertLoremMessage {
  type: 'google-docs-companion:insert-lorem';
  unit: LoremUnit;
  count: number;
  startWithLorem: boolean;
}

export type CompanionMessage =
  FetchDoiMessage | AddCitationMessage | InsertLoremMessage;

export type FetchDoiResponse =
  { ok: true; source: CitationSource } | { ok: false; error: string };

export type AddCitationResponse =
  { ok: true; message: string } | { ok: false; error: string };

export type InsertLoremResponse =
  { ok: true; message: string } | { ok: false; error: string };

export const isFetchDoiMessage = (value: unknown): value is FetchDoiMessage =>
  typeof value === 'object' &&
  value !== null &&
  (value as { type?: unknown }).type === 'google-docs-companion:fetch-doi' &&
  typeof (value as { input?: unknown }).input === 'string';

export const isAddCitationMessage = (
  value: unknown
): value is AddCitationMessage =>
  typeof value === 'object' &&
  value !== null &&
  (value as { type?: unknown }).type === 'google-docs-companion:add-citation' &&
  typeof (value as { source?: unknown }).source === 'object' &&
  (value as { source?: unknown }).source !== null;

export const isInsertLoremMessage = (
  value: unknown
): value is InsertLoremMessage =>
  typeof value === 'object' &&
  value !== null &&
  (value as { type?: unknown }).type === 'google-docs-companion:insert-lorem' &&
  ['paragraphs', 'sentences', 'words'].includes(
    (value as { unit?: unknown }).unit as string
  ) &&
  typeof (value as { count?: unknown }).count === 'number';
