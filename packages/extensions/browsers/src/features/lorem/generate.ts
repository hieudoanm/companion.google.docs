/**
 * Lorem ipsum generator — dependency-free, deterministic when given a seeded
 * random source. The word pool is the classical Cicero-derived vocabulary.
 */

export type LoremUnit = 'paragraphs' | 'sentences' | 'words';

export interface LoremOptions {
  unit: LoremUnit;
  /** Number of units to generate (clamped to 1..MAX_COUNT). */
  count: number;
  /** Start with the canonical “Lorem ipsum dolor sit amet, …” sentence. */
  startWithLorem: boolean;
}

export const MAX_COUNT = 50;

const WORDS = (
  'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod ' +
  'tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam ' +
  'quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo ' +
  'consequat duis aute irure in reprehenderit voluptate velit esse cillum ' +
  'fugiat nulla pariatur excepteur sint occaecat cupidatat non proident ' +
  'sunt culpa qui officia deserunt mollit anim id est laborum curabitur ' +
  'gravida arcu ac tortor dignissim convallis aenean et tortor at risus ' +
  'viverra adipiscing at in tellus integer feugiat scelerisque varius ' +
  'morbi enim nunc faucibus a pellentesque sit amet porttitor eget dolor'
).split(' ');

const CLASSIC_OPENING =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod ' +
  'tempor incididunt ut labore et dolore magna aliqua.';

export const clampCount = (count: number): number => {
  if (!Number.isFinite(count)) {
    return 1;
  }
  return Math.min(MAX_COUNT, Math.max(1, Math.round(count)));
};

const pick = (random: () => number): string =>
  WORDS[Math.floor(random() * WORDS.length) % WORDS.length] ?? 'lorem';

const sentence = (random: () => number, minWords = 6, span = 9): string => {
  const length = minWords + Math.floor(random() * span);
  const words: string[] = [];
  for (let i = 0; i < length; i += 1) {
    words.push(pick(random));
  }
  const text = words.join(' ');
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
};

const paragraph = (random: () => number): string => {
  const sentences = 4 + Math.floor(random() * 4);
  const parts: string[] = [];
  for (let i = 0; i < sentences; i += 1) {
    parts.push(sentence(random));
  }
  return parts.join(' ');
};

const wordCount = (text: string): number =>
  text.split(/\s+/).filter(Boolean).length;

const takeWords = (text: string, count: number): string => {
  const words = text.split(/\s+/).filter(Boolean).slice(0, count);
  const joined = words.join(' ').replace(/[.,;:]+$/, '');
  return `${joined}.`;
};

/**
 * Generate lorem ipsum text. Paragraphs are separated by a blank line so the
 * insertion layer can map them to document paragraph breaks.
 */
export const generateLorem = (
  options: LoremOptions,
  random: () => number = Math.random
): string => {
  const count = clampCount(options.count);

  if (options.unit === 'words') {
    let text = options.startWithLorem ? `${CLASSIC_OPENING} ` : '';
    while (wordCount(text) < count) {
      text += `${sentence(random)} `;
    }
    return takeWords(text.trim(), count);
  }

  if (options.unit === 'sentences') {
    const parts: string[] = [];
    if (options.startWithLorem) {
      parts.push(CLASSIC_OPENING);
    }
    while (parts.length < count) {
      parts.push(sentence(random));
    }
    return parts.slice(0, count).join(' ');
  }

  const paragraphs: string[] = [];
  if (options.startWithLorem) {
    paragraphs.push(
      `${CLASSIC_OPENING} ${sentence(random)} ${sentence(random)}`
    );
  }
  while (paragraphs.length < count) {
    paragraphs.push(paragraph(random));
  }
  return paragraphs.slice(0, count).join('\n\n');
};
