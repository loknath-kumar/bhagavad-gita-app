import * as Speech from 'expo-speech';
import { create } from 'zustand';

import { adjacentVerse, getVerse } from './content';
import { useStore, type AudioTrack } from './store';

/**
 * Phase 1 audio uses the device's text-to-speech engine as a stand-in.
 * Licensed human recordings (PRD 4.3) will replace `speakVerse` with streamed or
 * downloaded files; the playback state below stays the same.
 */

const LANGUAGE: Record<AudioTrack, string> = { sa: 'hi-IN', hi: 'hi-IN', en: 'en-IN' };

export const TRACK_LABELS: Record<AudioTrack, string> = { sa: 'Sanskrit', hi: 'हिन्दी', en: 'English' };
export const RATES = [0.75, 1, 1.25, 1.5] as const;

function speechText(verseId: string, track: AudioTrack): string {
  const v = getVerse(verseId);
  if (!v) return '';
  if (track === 'sa') return v.sanskrit.replace(/।।[\d.]+।।/g, '').replace(/।/g, ', ').replace(/\s+/g, ' ').trim();
  return v.translations[track];
}

type AudioState = {
  verseId?: string;
  playing: boolean;
  repeat: boolean;
  /** Bumped on every new utterance so stale onDone callbacks are ignored. */
  token: number;
  play: (verseId: string) => void;
  toggle: () => void;
  stop: () => void;
  next: () => void;
  previous: () => void;
  setRepeat: (repeat: boolean) => void;
};

export const useAudio = create<AudioState>()((set, get) => {
  const speak = (verseId: string) => {
    const token = get().token + 1;
    const { audioTrack, playbackRate } = useStore.getState().prefs;
    set({ verseId, playing: true, token });
    Speech.stop();
    Speech.speak(speechText(verseId, audioTrack), {
      language: LANGUAGE[audioTrack],
      rate: playbackRate,
      onDone: () => {
        if (get().token !== token) return;
        useStore.getState().markRead(verseId);
        if (get().repeat) return speak(verseId);
        const nxt = adjacentVerse(verseId, 1);
        const sameChapter = nxt && getVerse(verseId)?.chapter === nxt.chapter;
        if (useStore.getState().prefs.autoAdvance && nxt && sameChapter) speak(nxt.id);
        else set({ playing: false });
      },
      onStopped: () => {
        if (get().token === token) set({ playing: false });
      },
      onError: () => set({ playing: false }),
    });
  };

  return {
    playing: false,
    repeat: false,
    token: 0,
    play: (verseId) => speak(verseId),
    toggle: () => {
      const { playing, verseId } = get();
      if (playing) {
        set({ playing: false, token: get().token + 1 });
        Speech.stop();
      } else if (verseId) speak(verseId);
    },
    stop: () => {
      set({ playing: false, token: get().token + 1 });
      Speech.stop();
    },
    next: () => {
      const id = get().verseId;
      const nxt = id && adjacentVerse(id, 1);
      if (nxt) speak(nxt.id);
    },
    previous: () => {
      const id = get().verseId;
      const prev = id && adjacentVerse(id, -1);
      if (prev) speak(prev.id);
    },
    setRepeat: (repeat) => set({ repeat }),
  };
});
