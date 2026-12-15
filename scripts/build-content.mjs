// Builds content/gita.json from the public-domain gita/gita dataset (The Unlicense).
// Run: node scripts/build-content.mjs
// Sanskrit text, transliteration and word meanings are kept exactly as published,
// apart from trimming surrounding whitespace. Translations have their leading
// "।।2.47।।" verse-number prefix removed, since the app shows the number itself.
import { writeFile } from 'node:fs/promises';

const BASE = 'https://raw.githubusercontent.com/gita/gita/main/data';
const TRANSLATIONS = {
  hi: 'Swami Ramsukhdas',
  en: 'Swami Sivananda',
};

async function get(name) {
  const res = await fetch(`${BASE}/${name}`);
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`);
  return res.json();
}

const [chapters, verses, translations] = await Promise.all([
  get('chapters.json'),
  get('verse.json'),
  get('translation.json'),
]);

const byVerse = new Map();
for (const t of translations) {
  const lang = Object.entries(TRANSLATIONS).find(([, author]) => author === t.authorName)?.[0];
  if (!lang) continue;
  const text = String(t.description)
    .trim()
    .replace(/^।।\s*\d+\.\d+\s*।।\s*/, '')
    .trim();
  const entry = byVerse.get(String(t.verse_id)) ?? {};
  entry[lang] = text;
  byVerse.set(String(t.verse_id), entry);
}

const out = {
  source: {
    name: 'gita/gita',
    url: 'https://github.com/gita/gita',
    license: 'The Unlicense (public domain)',
    translations: TRANSLATIONS,
    builtAt: new Date().toISOString().slice(0, 10),
  },
  chapters: chapters
    .map((c) => ({
      number: Number(c.chapter_number),
      name: c.name,
      nameTransliterated: c.name_transliterated,
      nameTranslation: c.name_translation,
      nameMeaning: c.name_meaning,
      summary: { en: c.chapter_summary?.trim(), hi: c.chapter_summary_hindi?.trim() },
      verseCount: Number(c.verses_count),
    }))
    .sort((a, b) => a.number - b.number),
  verses: verses
    .map((v) => {
      const chapter = Number(v.chapter_number);
      const verse = Number(v.verse_number);
      const tr = byVerse.get(String(v.id)) ?? {};
      if (!tr.hi || !tr.en) throw new Error(`Missing translation for ${chapter}.${verse}`);
      return {
        id: `BG${chapter}.${verse}`,
        chapter,
        verse,
        sanskrit: String(v.text).trim(),
        transliteration: String(v.transliteration).trim(),
        wordMeanings: String(v.word_meanings).trim(),
        translations: tr,
      };
    })
    .sort((a, b) => a.chapter - b.chapter || a.verse - b.verse),
};

for (const c of out.chapters) {
  const n = out.verses.filter((v) => v.chapter === c.number).length;
  if (n !== c.verseCount) throw new Error(`Chapter ${c.number}: ${n} verses, expected ${c.verseCount}`);
}

await writeFile(new URL('../content/gita.json', import.meta.url), JSON.stringify(out));
console.log(`Wrote ${out.chapters.length} chapters, ${out.verses.length} verses`);
