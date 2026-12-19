const DOI_PATTERN = /10\.\d{4,9}\/[^\s"<>]+/i;

const countCharacter = (value: string, character: string): number =>
  value.split(character).length - 1;

export const cleanDoi = (value: string): string => {
  let result = value.trim().replace(/^\/+/, '');
  while (/[.,;:'"!]$/.test(result)) {
    result = result.slice(0, -1);
  }
  while (
    result.endsWith(')') &&
    countCharacter(result, ')') > countCharacter(result, '(')
  ) {
    result = result.slice(0, -1);
  }
  while (
    result.endsWith(']') &&
    countCharacter(result, ']') > countCharacter(result, '[')
  ) {
    result = result.slice(0, -1);
  }
  return result;
};

export const extractDoi = (input: string): string | null => {
  let value = input.trim();
  if (!value) {
    return null;
  }

  try {
    value = decodeURIComponent(value);
  } catch {
    // Plain DOIs are not necessarily valid percent-encoded strings.
  }

  value = value.replace(/^doi:\s*/i, '');

  try {
    const url = new URL(value);
    if (
      url.hostname === 'doi.org' ||
      url.hostname === 'www.doi.org' ||
      url.hostname === 'dx.doi.org'
    ) {
      value = url.pathname;
    }
  } catch {
    // Bare DOIs are expected here too.
  }

  const match = value.match(DOI_PATTERN);
  if (!match?.[0]) {
    return null;
  }
  const doi = cleanDoi(match[0]);
  return DOI_PATTERN.test(doi) ? doi : null;
};

export const doiUrl = (doi: string): string =>
  `https://doi.org/${encodeURI(doi)}`;
