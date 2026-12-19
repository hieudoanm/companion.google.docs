import type { CitationSource, Contributor } from '../../shared/types';

export const contributorName = (contributor: Contributor): string => {
  if (contributor.literal) {
    return contributor.literal;
  }
  return [contributor.given, contributor.family]
    .filter((part): part is string => Boolean(part))
    .join(' ');
};

export const authorsSummary = (source: CitationSource): string => {
  if (!source.authors.length) {
    return 'No authors listed';
  }
  const names = source.authors.slice(0, 3).map(contributorName);
  const suffix =
    source.authors.length > 3 ? ` +${source.authors.length - 3}` : '';
  return names.join(', ') + suffix;
};

export const metadataSummary = (source: CitationSource): string =>
  [
    source.containerTitle,
    source.year,
    source.volume ? `vol. ${source.volume}` : undefined,
    source.issue ? `issue ${source.issue}` : undefined,
    source.pages ? `pp. ${source.pages}` : undefined,
  ]
    .filter((part): part is string => Boolean(part))
    .join(' · ');
