/**
 * Scripture content. The app downloads the edition from the API on first launch
 * (see edition.ts), keeps it on the device, and installs it here with setEdition().
 * Screens render only after that, so the lookups below can assume content is present.
 */

export type Lang = 'hi' | 'en';

export type Chapter = {
  number: number;
  name: string;
  nameTransliterated: string;
  nameTranslation: string;
  nameMeaning: string;
  summary: { en?: string; hi?: string };
  verseCount: number;
};

export type Verse = {
  /** Stable id, independent of any translation, e.g. "BG2.47". */
  id: string;
  chapter: number;
  verse: number;
  sanskrit: string;
  transliteration: string;
  wordMeanings: string;
  translations: Record<Lang, string>;
};

export type Source = {
  id?: string;
  name: string;
  url: string;
  license: string;
  translations: Record<string, string>;
};

export type Edition = {
  version: string;
  source: Source;
  chapters: Chapter[];
  verses: Verse[];
};

// Live bindings: importers always see the installed edition.
export let source: Source = { name: '', url: '', license: '', translations: {} };
export let chapters: Chapter[] = [];
export let verses: Verse[] = [];
export let TOTAL_VERSES = 0;
let verseIndex = new Map<string, number>();

export function setEdition(edition: Edition) {
  source = edition.source;
  chapters = [...edition.chapters].sort((a, b) => a.number - b.number);
  verses = [...edition.verses].sort((a, b) => a.chapter - b.chapter || a.verse - b.verse);
  TOTAL_VERSES = verses.length;
  verseIndex = new Map(verses.map((v, i) => [v.id, i]));
}

/** Minimal shape check before trusting downloaded or cached data. */
export function isEdition(x: unknown): x is Edition {
  const e = x as Edition;
  return !!e && typeof e.version === 'string' && Array.isArray(e.chapters) && e.chapters.length === 18
    && Array.isArray(e.verses) && e.verses.length > 0 && typeof e.verses[0]?.sanskrit === 'string';
}

export const verseId = (chapter: number, verse: number) => `BG${chapter}.${verse}`;
export const getVerse = (id: string): Verse | undefined => {
  const i = verseIndex.get(id);
  return i === undefined ? undefined : verses[i];
};
export const getChapter = (n: number) => chapters.find((c) => c.number === n);
export const chapterVerses = (n: number) => verses.filter((v) => v.chapter === n);

export function adjacentVerse(id: string, step: 1 | -1): Verse | undefined {
  const i = verseIndex.get(id);
  return i === undefined ? undefined : verses[i + step];
}

/** "BG2.47" -> "2.47" */
export const shortRef = (id: string) => id.replace(/^BG/, '');

/** Split a shloka into display lines, dropping blank lines. Text is not altered. */
export const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

/** Deterministic verse of the day, the same for everyone on a given date. */
export function dailyVerse(date = new Date()): Verse {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return verses[(day * 7919) % verses.length];
}

export type WordMeaning = { word: string; meaning: string };
export function parseWordMeanings(text: string): WordMeaning[] {
  return text
    .split(';')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [word, ...rest] = part.split('—');
      return { word: word.trim(), meaning: rest.join('—').trim() };
    });
}
