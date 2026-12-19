import type {
  Contributor,
  CitationSource,
  GoogleSourceType,
} from '../../shared/types';

export interface CrossrefWork {
  DOI?: unknown;
  type?: unknown;
  title?: unknown;
  'container-title'?: unknown;
  author?: unknown;
  publisher?: unknown;
  volume?: unknown;
  issue?: unknown;
  page?: unknown;
  URL?: unknown;
  published?: unknown;
  'published-print'?: unknown;
  'published-online'?: unknown;
  issued?: unknown;
}

const asRecord = (value: unknown): Record<string, unknown> | null =>
  typeof value === 'object' && value !== null
    ? (value as Record<string, unknown>)
    : null;

const BASIC_ENTITIES: Record<string, string> = {
  amp: '&',
  apos: "'",
  gt: '>',
  lt: '<',
  nbsp: ' ',
  quot: '"',
};

const decodeEntity = (entity: string): string => {
  const lower = entity.toLocaleLowerCase();
  if (lower.startsWith('#x')) {
    const codePoint = Number.parseInt(lower.slice(2), 16);
    return Number.isInteger(codePoint) &&
      codePoint >= 0 &&
      codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : `&${entity};`;
  }
  if (lower.startsWith('#')) {
    const codePoint = Number.parseInt(lower.slice(1), 10);
    return Number.isInteger(codePoint) &&
      codePoint >= 0 &&
      codePoint <= 0x10ffff
      ? String.fromCodePoint(codePoint)
      : `&${entity};`;
  }
  return BASIC_ENTITIES[lower] ?? `&${entity};`;
};

const plainText = (value: string): string =>
  value
    .replace(/<[^>]*>/g, '')
    .replace(
      /&(#x[\da-f]+|#\d+|amp|apos|gt|lt|nbsp|quot);/gi,
      (_match, entity: string) => decodeEntity(entity)
    )
    .replace(/\s+/g, ' ')
    .trim();

const firstString = (value: unknown): string | undefined => {
  if (typeof value === 'string' && plainText(value)) {
    return plainText(value);
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      if (typeof item === 'string' && plainText(item)) {
        return plainText(item);
      }
    }
  }
  return undefined;
};

const dateParts = (value: unknown): number[] => {
  const record = asRecord(value);
  const parts = record?.['date-parts'];
  if (!Array.isArray(parts)) {
    return [];
  }
  const first = parts[0];
  if (!Array.isArray(first)) {
    return [];
  }
  return first.filter((part): part is number => typeof part === 'number');
};

const publicationDate = (work: CrossrefWork): number[] =>
  dateParts(work['published-print']).length
    ? dateParts(work['published-print'])
    : dateParts(work['published-online']).length
      ? dateParts(work['published-online'])
      : dateParts(work.published).length
        ? dateParts(work.published)
        : dateParts(work.issued);

const contributor = (value: unknown): Contributor | null => {
  const record = asRecord(value);
  if (!record) {
    return null;
  }
  const given = firstString(record.given);
  const family = firstString(record.family);
  const literal = firstString(record.name);
  if (!given && !family && !literal) {
    return null;
  }
  const result: Contributor = {};
  if (given) {
    result.given = given;
  }
  if (family) {
    result.family = family;
  }
  if (literal) {
    result.literal = literal;
  }
  return result;
};

const sourceType = (crossrefType: string): GoogleSourceType => {
  switch (crossrefType) {
    case 'journal-article':
    case 'proceedings-article':
      return 'Journal article';
    case 'book':
    case 'monograph':
    case 'edited-book':
    case 'reference-book':
      return 'Book';
    case 'book-chapter':
    case 'book-section':
      return 'Book section';
    case 'newspaper-article':
      return 'Newspaper article';
    default:
      return 'Miscellaneous';
  }
};

export const normalizeCrossrefWork = (
  work: CrossrefWork,
  fallbackDoi: string
): CitationSource => {
  const doi = firstString(work.DOI) ?? fallbackDoi;
  const title = firstString(work.title);
  if (!title) {
    throw new Error('Crossref returned a work without a title.');
  }
  const crossrefType = firstString(work.type) ?? 'unknown';
  const authors = Array.isArray(work.author)
    ? work.author
        .map(contributor)
        .filter((item): item is Contributor => item !== null)
    : [];
  const [year, month, day] = publicationDate(work);
  const result: CitationSource = {
    doi,
    title,
    authors,
    crossrefType,
    sourceType: sourceType(crossrefType),
    accessedBy: 'Website',
  };
  const containerTitle = firstString(work['container-title']);
  const publisher = firstString(work.publisher);
  const volume = firstString(work.volume);
  const issue = firstString(work.issue);
  const pages = firstString(work.page);
  const url = firstString(work.URL);
  if (containerTitle) {
    result.containerTitle = containerTitle;
  }
  if (publisher) {
    result.publisher = publisher;
  }
  if (volume) {
    result.volume = volume;
  }
  if (issue) {
    result.issue = issue;
  }
  if (pages) {
    result.pages = pages;
  }
  if (url) {
    result.url = url;
  }
  if (year) {
    result.year = String(year);
  }
  if (month) {
    result.month = String(month);
  }
  if (day) {
    result.day = String(day);
  }
  return result;
};
