import { chapterProgress, continueTarget, useStore } from '../store';

beforeEach(() => useStore.setState(useStore.getInitialState(), true));

describe('progress', () => {
  it('continues at the next unread verse', () => {
    const s = useStore.getState();
    s.openVerse('BG2.15');
    for (let v = 1; v <= 15; v++) s.markRead(`BG2.${v}`);
    expect(continueTarget(useStore.getState())).toBe('BG2.16');
    expect(chapterProgress(useStore.getState().read, 2)).toEqual({ done: 15, total: 72, complete: false });
  });

  it('starts at 1.1 for a new reader', () => {
    expect(continueTarget(useStore.getState())).toBe('BG1.1');
  });

  it('marks a chapter complete', () => {
    for (let v = 1; v <= 47; v++) useStore.getState().markRead(`BG1.${v}`);
    expect(chapterProgress(useStore.getState().read, 1).complete).toBe(true);
  });
});

describe('saving', () => {
  it('keeps bookmarks and favorites separate', () => {
    const s = useStore.getState();
    s.toggleBookmark('BG2.47');
    s.toggleFavorite('BG6.5');
    const st = useStore.getState();
    expect(st.bookmarks.map((b) => b.target)).toEqual(['BG2.47']);
    expect(Object.keys(st.favorites)).toEqual(['BG6.5']);
  });

  it('lets one verse sit in several collections and reorders', () => {
    const s = useStore.getState();
    const [a, b] = useStore.getState().collections;
    s.toggleInCollection(a.id, 'BG2.47');
    s.toggleInCollection(b.id, 'BG2.47');
    s.toggleInCollection(a.id, 'BG3.19');
    s.moveInCollection(a.id, 'BG3.19', -1);
    const cs = useStore.getState().collections;
    expect(cs[0].verseIds).toEqual(['BG3.19', 'BG2.47']);
    expect(cs[1].verseIds).toEqual(['BG2.47']);
  });

  it('creates, edits and deletes notes', () => {
    const s = useStore.getState();
    s.saveNote('BG2.47', 'First thought');
    const created = useStore.getState().notes['BG2.47'];
    s.saveNote('BG2.47', 'Second thought');
    const edited = useStore.getState().notes['BG2.47'];
    expect(edited.text).toBe('Second thought');
    expect(edited.createdAt).toBe(created.createdAt);
    s.deleteNote('BG2.47');
    expect(useStore.getState().notes['BG2.47']).toBeUndefined();
  });
});
