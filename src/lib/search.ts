import { getVerse, verses, verseId, chapters, type Verse } from './content';
import type { Collection, Note } from './store';

export type SearchScope = 'all' | 'sanskrit' | 'hindi' | 'english' | 'mine';

export type SearchResult =
  | { kind: 'verse'; verse: Verse; field: string; snippet: Snippet }
  | { kind: 'note'; verse: Verse; snippet: Snippet }
  | { kind: 'collection'; collection: Collection };

export type Snippet = { before: string; hit: string; after: string };

/** Lowercase and strip diacritics so "karmani" matches "karmaṇi". */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function snippet(text: string, query: string, radius = 50): Snippet | undefined {
  const folded = fold(text);
  const q = fold(query);
  const i = folded.indexOf(q);
  if (i < 0) return undefined;
  // Folding can change length only for combining marks; map back approximately by NFD.
  const nfd = text.normalize('NFD');
  const plain = nfd.replace(/[̀-ͯ]/g, '');
  if (plain.length !== folded.length) return { before: '', hit: text.slice(0, 80), after: '' };
  const start = Math.max(0, i - radius);
  const end = Math.min(plain.length, i + q.length + radius);
  const pick = (a: number, b: number) => plain.slice(a, b);
  return {
    before: (start > 0 ? '…' : '') + pick(start, i),
    hit: pick(i, i + q.length),
    after: pick(i + q.length, end) + (end < plain.length ? '…' : ''),
  };
}

const REF = /^\s*(\d{1,2})(?:\s*[.:,\s]\s*(\d{1,2}))?\s*$/;

/** "2.47" -> that verse; "2" -> first verse of chapter 2. */
export function parseReference(query: string): string | undefined {
  const m = REF.exec(query);
  if (!m) return undefined;
  const c = Number(m[1]);
  const chapter = chapters.find((x) => x.number === c);
  if (!chapter) return undefined;
  const v = m[2] ? Number(m[2]) : 1;
  if (v < 1 || v > chapter.verseCount) return undefined;
  return verseId(c, v);
}

export function search(
  query: string,
  scope: SearchScope,
  personal: { notes: Record<string, Note>; collections: Collection[] },
  limit = 60,
): SearchResult[] {
  const q = query.trim();
  if (q.length < 2 && !parseReference(q)) return [];
  const out: SearchResult[] = [];

  const ref = parseReference(q);
  if (ref && scope !== 'mine') {
    const v = getVerse(ref);
    if (v) out.push({ kind: 'verse', verse: v, field: 'Reference', snippet: { before: '', hit: v.translations.en.slice(0, 90), after: '…' } });
  }

  if (scope !== 'mine') {
    const fields: [string, (v: Verse) => string][] = [];
    if (scope === 'all' || scope === 'sanskrit') {
      fields.push(['Sanskrit', (v) => v.sanskrit], ['Transliteration', (v) => v.transliteration]);
    }
    if (scope === 'all' || scope === 'hindi') fields.push(['हिन्दी', (v) => v.translations.hi]);
    if (scope === 'all' || scope === 'english') {
      fields.push(['English', (v) => v.translations.en], ['Word meanings', (v) => v.wordMeanings]);
    }
    for (const v of verses) {
      if (out.length >= limit) break;
      for (const [field, get] of fields) {
        const s = snippet(get(v), q);
        if (s) {
          out.push({ kind: 'verse', verse: v, field, snippet: s });
          break;
        }
      }
    }
  }

  if (scope === 'all' || scope === 'mine') {
    for (const note of Object.values(personal.notes)) {
      const s = snippet(note.text, q);
      const v = getVerse(note.verseId);
      if (s && v) out.push({ kind: 'note', verse: v, snippet: s });
    }
    for (const c of personal.collections) {
      if (fold(c.name).includes(fold(q)) || (c.description && fold(c.description).includes(fold(q)))) {
        out.push({ kind: 'collection', collection: c });
      }
    }
  }
  return out;
}
