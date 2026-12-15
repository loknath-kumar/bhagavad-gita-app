import { fold, parseReference, search } from '../search';

const empty = { notes: {}, collections: [] };

describe('search', () => {
  it('parses verse references', () => {
    expect(parseReference('2.47')).toBe('BG2.47');
    expect(parseReference('2 47')).toBe('BG2.47');
    expect(parseReference('18')).toBe('BG18.1');
    expect(parseReference('2.99')).toBeUndefined();
    expect(parseReference('19.1')).toBeUndefined();
  });

  it('ignores diacritics', () => {
    expect(fold('karmaṇi')).toBe('karmani');
  });

  it('finds English, transliteration and Hindi text', () => {
    expect(search('inaction', 'english', empty).some((r) => r.kind === 'verse' && r.verse.id === 'BG2.47')).toBe(true);
    expect(search('karmany-evadhikaras', 'sanskrit', empty)[0]).toMatchObject({ kind: 'verse', field: 'Transliteration' });
    expect(search('अकर्मण्यता', 'hindi', empty).some((r) => r.kind === 'verse' && r.verse.id === 'BG2.47')).toBe(true);
  });

  it('searches personal notes', () => {
    const notes = { 'BG2.47': { verseId: 'BG2.47', text: 'Focus on sincere work', createdAt: '', updatedAt: '' } };
    const res = search('sincere', 'mine', { notes, collections: [] });
    expect(res).toHaveLength(1);
    expect(res[0].kind).toBe('note');
  });
});
