import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { chapterVerses, getChapter, verseId, type Lang } from './content';
import type { ThemeName } from './theme';

/**
 * All personal data lives on the device (guest mode). Every record references the
 * stable verse id ("BG2.47"), never translated text, so it can sync to the API later.
 */

export type Timestamp = string; // ISO 8601

export type Bookmark = {
  /** A verse id ("BG2.47") or a chapter id ("CH2"). */
  target: string;
  note?: string;
  createdAt: Timestamp;
};

export type Collection = {
  id: string;
  name: string;
  description?: string;
  /** Ordered verse ids. A verse can sit in several collections. */
  verseIds: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type Note = {
  verseId: string;
  text: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
};

export type TranslationMode = Lang | 'both';
export type AudioTrack = 'sa' | 'hi' | 'en';

export type Preferences = {
  theme: ThemeName;
  fontSizeIndex: number;
  translation: TranslationMode;
  showTransliteration: boolean;
  showWordMeanings: boolean;
  audioTrack: AudioTrack;
  playbackRate: number;
  autoAdvance: boolean;
  dailyShloka: boolean;
  dailyReminderTime: string; // "06:30"
  readingReminder: boolean;
};

export type HistoryEntry = { verseId: string; at: Timestamp };

type State = {
  /** verse id -> when it was first marked read */
  read: Record<string, Timestamp>;
  lastRead?: HistoryEntry;
  history: HistoryEntry[];
  bookmarks: Bookmark[];
  /** verse id -> when it was liked */
  favorites: Record<string, Timestamp>;
  collections: Collection[];
  notes: Record<string, Note>;
  prefs: Preferences;
};

type Actions = {
  openVerse: (id: string) => void;
  markRead: (id: string) => void;
  setRead: (id: string, read: boolean) => void;
  toggleBookmark: (target: string) => void;
  setBookmarkNote: (target: string, note: string) => void;
  toggleFavorite: (id: string) => void;
  createCollection: (name: string, description?: string) => string;
  renameCollection: (id: string, name: string, description?: string) => void;
  deleteCollection: (id: string) => void;
  toggleInCollection: (collectionId: string, verseId: string) => void;
  moveInCollection: (collectionId: string, verseId: string, step: -1 | 1) => void;
  saveNote: (verseId: string, text: string) => void;
  deleteNote: (verseId: string) => void;
  setPrefs: (patch: Partial<Preferences>) => void;
};

export const DEFAULT_COLLECTIONS = [
  'My Favorites',
  'Life Lessons',
  'Peace & Mind',
  'Motivation',
  'Karma & Duty',
  'Read Later',
];

const now = () => new Date().toISOString();
const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;

const defaultPrefs: Preferences = {
  theme: 'light',
  fontSizeIndex: 1,
  translation: 'both',
  showTransliteration: true,
  showWordMeanings: false,
  audioTrack: 'sa',
  playbackRate: 1,
  autoAdvance: true,
  dailyShloka: true,
  dailyReminderTime: '06:30',
  readingReminder: false,
};

function initialState(): State {
  const t = now();
  return {
    read: {},
    history: [],
    bookmarks: [],
    favorites: {},
    collections: DEFAULT_COLLECTIONS.map((name, i) => ({
      id: `default-${i}`,
      name,
      verseIds: [],
      createdAt: t,
      updatedAt: t,
    })),
    notes: {},
    prefs: defaultPrefs,
  };
}

const HISTORY_LIMIT = 200;

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      ...initialState(),

      openVerse: (id) =>
        set((s) => {
          const entry = { verseId: id, at: now() };
          const history = [entry, ...s.history.filter((h) => h.verseId !== id)].slice(0, HISTORY_LIMIT);
          return { lastRead: entry, history };
        }),

      markRead: (id) => {
        if (get().read[id]) return;
        set((s) => ({ read: { ...s.read, [id]: now() } }));
      },

      setRead: (id, isRead) =>
        set((s) => {
          const read = { ...s.read };
          if (isRead) read[id] = read[id] ?? now();
          else delete read[id];
          return { read };
        }),

      toggleBookmark: (target) =>
        set((s) =>
          s.bookmarks.some((b) => b.target === target)
            ? { bookmarks: s.bookmarks.filter((b) => b.target !== target) }
            : { bookmarks: [{ target, createdAt: now() }, ...s.bookmarks] },
        ),

      setBookmarkNote: (target, note) =>
        set((s) => ({
          bookmarks: s.bookmarks.map((b) => (b.target === target ? { ...b, note: note.trim() || undefined } : b)),
        })),

      toggleFavorite: (id) =>
        set((s) => {
          const favorites = { ...s.favorites };
          if (favorites[id]) delete favorites[id];
          else favorites[id] = now();
          return { favorites };
        }),

      createCollection: (name, description) => {
        const id = newId();
        const t = now();
        set((s) => ({
          collections: [...s.collections, { id, name: name.trim(), description, verseIds: [], createdAt: t, updatedAt: t }],
        }));
        return id;
      },

      renameCollection: (id, name, description) =>
        set((s) => ({
          collections: s.collections.map((c) =>
            c.id === id ? { ...c, name: name.trim() || c.name, description, updatedAt: now() } : c,
          ),
        })),

      deleteCollection: (id) => set((s) => ({ collections: s.collections.filter((c) => c.id !== id) })),

      toggleInCollection: (collectionId, vId) =>
        set((s) => ({
          collections: s.collections.map((c) =>
            c.id !== collectionId
              ? c
              : {
                  ...c,
                  verseIds: c.verseIds.includes(vId) ? c.verseIds.filter((x) => x !== vId) : [...c.verseIds, vId],
                  updatedAt: now(),
                },
          ),
        })),

      moveInCollection: (collectionId, vId, step) =>
        set((s) => ({
          collections: s.collections.map((c) => {
            if (c.id !== collectionId) return c;
            const ids = [...c.verseIds];
            const i = ids.indexOf(vId);
            const j = i + step;
            if (i < 0 || j < 0 || j >= ids.length) return c;
            [ids[i], ids[j]] = [ids[j], ids[i]];
            return { ...c, verseIds: ids, updatedAt: now() };
          }),
        })),

      saveNote: (vId, text) =>
        set((s) => {
          const trimmed = text.trim();
          const notes = { ...s.notes };
          if (!trimmed) {
            delete notes[vId];
            return { notes };
          }
          const existing = notes[vId];
          const t = now();
          notes[vId] = { verseId: vId, text: trimmed, createdAt: existing?.createdAt ?? t, updatedAt: t };
          return { notes };
        }),

      deleteNote: (vId) =>
        set((s) => {
          const notes = { ...s.notes };
          delete notes[vId];
          return { notes };
        }),

      setPrefs: (patch) => set((s) => ({ prefs: { ...s.prefs, ...patch } })),
    }),
    {
      name: 'gita-personal-data',
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<State>;
        return { ...current, ...p, prefs: { ...defaultPrefs, ...p.prefs } };
      },
    },
  ),
);

/* ---------- derived helpers ---------- */

export const chapterBookmarkId = (n: number) => `CH${n}`;

export function chapterProgress(read: Record<string, Timestamp>, chapter: number) {
  const c = getChapter(chapter);
  const total = c?.verseCount ?? 0;
  let done = 0;
  for (let v = 1; v <= total; v++) if (read[verseId(chapter, v)]) done++;
  return { done, total, complete: total > 0 && done === total };
}

/** Where "Continue reading" should take the user. */
export function continueTarget(state: Pick<State, 'lastRead' | 'read'>): string {
  const last = state.lastRead?.verseId;
  if (!last) return verseId(1, 1);
  const m = /^BG(\d+)\.(\d+)$/.exec(last);
  if (!m) return verseId(1, 1);
  const chapter = Number(m[1]);
  const vs = chapterVerses(chapter);
  const from = vs.findIndex((v) => v.id === last);
  // If the last verse opened is already read, go to the next unread verse in that chapter.
  if (!state.read[last]) return last;
  const next = vs.slice(from + 1).find((v) => !state.read[v.id]);
  if (next) return next.id;
  return chapter < 18 ? verseId(chapter + 1, 1) : last;
}
