import type { CitationSource, Contributor } from '../../shared/types';
import { doiUrl } from '../crossref/doi';

export interface CitationFieldValue {
  labels: string[];
  value: string;
  required: boolean;
}

const add = (
  fields: CitationFieldValue[],
  labels: string[],
  value: string | undefined,
  required = false
): void => {
  if (!value?.trim()) {
    return;
  }
  fields.push({ labels, value: value.trim(), required });
};

export const citationFieldValues = (
  source: CitationSource
): CitationFieldValue[] => {
  const fields: CitationFieldValue[] = [];
  const url = source.url ?? doiUrl(source.doi);

  add(fields, ['article title', 'title'], source.title, true);

  if (source.sourceType === 'Journal article') {
    add(
      fields,
      ['journal title', 'journal name', 'periodical title'],
      source.containerTitle,
      true
    );
    add(fields, ['volume'], source.volume);
    add(fields, ['issue', 'number'], source.issue);
    add(fields, ['pages', 'page range'], source.pages);
    add(fields, ['published day', 'day'], source.day);
    add(fields, ['published month', 'month'], source.month);
    add(
      fields,
      ['published year', 'year', 'publication year'],
      source.year,
      true
    );
    add(fields, ['doi', 'standard number'], source.doi);
    add(
      fields,
      ['website title', 'website name'],
      source.containerTitle ?? source.publisher
    );
    add(fields, ['url'], url);

    const accessed = new Date();
    add(fields, ['accessed day'], String(accessed.getDate()));
    add(fields, ['accessed month'], String(accessed.getMonth() + 1));
    add(fields, ['accessed year'], String(accessed.getFullYear()));
    return fields;
  }

  if (source.sourceType === 'Book') {
    add(fields, ['publisher'], source.publisher, true);
    add(
      fields,
      ['year', 'published year', 'publication year'],
      source.year,
      true
    );
    add(fields, ['doi'], source.doi);
    add(fields, ['url'], url);
    return fields;
  }

  if (source.sourceType === 'Book section') {
    add(fields, ['book title'], source.containerTitle, true);
    add(fields, ['publisher'], source.publisher);
    add(
      fields,
      ['year', 'published year', 'publication year'],
      source.year,
      true
    );
    add(fields, ['pages', 'page range'], source.pages);
    add(fields, ['doi'], source.doi);
    add(fields, ['url'], url);
    return fields;
  }

  if (source.sourceType === 'Newspaper article') {
    add(fields, ['newspaper name', 'newspaper'], source.containerTitle, true);
    add(fields, ['year'], source.year, true);
    add(fields, ['month'], source.month);
    add(fields, ['day'], source.day);
    add(fields, ['pages', 'page range'], source.pages);
    add(fields, ['doi'], source.doi);
    add(fields, ['url'], url);
    return fields;
  }

  add(fields, ['publisher'], source.publisher);
  add(fields, ['year', 'published year', 'publication year'], source.year);
  add(fields, ['doi'], source.doi);
  add(fields, ['url'], url);
  return fields;
};

export const splitGivenName = (
  given: string | undefined
): { first: string; middle: string } => {
  const parts = (given ?? '').trim().split(/\s+/).filter(Boolean);
  return {
    first: parts[0] ?? '',
    middle: parts.slice(1).join(' '),
  };
};

export const personFields = (
  contributor: Contributor
): { first: string; middle: string; last: string } => {
  if (contributor.literal && !contributor.family) {
    return { first: '', middle: '', last: contributor.literal };
  }
  const given = splitGivenName(contributor.given);
  return {
    first: given.first,
    middle: given.middle,
    last: contributor.family ?? contributor.literal ?? '',
  };
};
