import { chapters, dailyVerse, getVerse, lines, parseWordMeanings, verses } from '../content';

describe('content', () => {
  it('has all 18 chapters with matching verse counts', () => {
    expect(chapters).toHaveLength(18);
    for (const c of chapters) {
      expect(verses.filter((v) => v.chapter === c.number)).toHaveLength(c.verseCount);
    }
  });

  it('gives every verse a unique stable id and both translations', () => {
    const ids = new Set(verses.map((v) => v.id));
    expect(ids.size).toBe(verses.length);
    for (const v of verses) {
      expect(v.id).toBe(`BG${v.chapter}.${v.verse}`);
      expect(v.sanskrit.length).toBeGreaterThan(0);
      expect(v.translations.hi.length).toBeGreaterThan(0);
      expect(v.translations.en.length).toBeGreaterThan(0);
    }
  });

  it('keeps the Sanskrit of 2.47 exactly as published', () => {
    expect(lines(getVerse('BG2.47')!.sanskrit)).toEqual([
      'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।',
      'मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि।।2.47।।',
    ]);
  });

  it('parses word meanings', () => {
    const wm = parseWordMeanings(getVerse('BG2.47')!.wordMeanings);
    expect(wm[0]).toEqual({ word: 'karmaṇi', meaning: 'in prescribed duties' });
  });

  it('picks the same verse of the day for the same date', () => {
    const d = new Date(2026, 11, 15);
    expect(dailyVerse(d).id).toBe(dailyVerse(new Date(2026, 11, 15, 22)).id);
  });
});
