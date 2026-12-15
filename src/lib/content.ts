import data from '../../content/gita.json';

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

export const source = data.source;
export const chapters: Chapter[] = data.chapters as Chapter[];
export const verses: Verse[] = data.verses as Verse[];
export const TOTAL_VERSES = verses.length;

const verseIndex = new Map(verses.map((v, i) => [v.id, i]));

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
