# Bhagavad Gita — reading & listening companion (Android app)

Expo (React Native, TypeScript) app for reading, listening to, saving and reflecting on the Bhagavad Gita.
This repo is Phase 1 of the PRD: guest mode, everything stored on the phone, no login.

Sibling repos: `bhagavad-gita-api` (Spring Boot + PostgreSQL) and `bhagavad-gita-web` (Next.js).

## What's in Phase 1

- **Read:** all 18 chapters, 701 verses. Sanskrit, Roman transliteration, word meanings,
  Hindi (Swami Ramsukhdas) and English (Swami Sivananda) translations. Jump to any verse (`2.47`).
- **Reader controls:** Hindi / English / both, show or hide transliteration and word meanings,
  five text sizes, Light / Sepia / Dark themes, previous / next verse.
- **Progress:** a verse counts as read after 4 seconds on screen (or when its audio finishes), or mark it
  manually. Per-chapter and overall progress, and Continue reading on Home.
- **Saving:** bookmarks (verses and chapters, optional note), favorites (kept separate), collections
  (six defaults plus your own; one verse can be in many; rename, delete, reorder), private notes with
  created / edited dates, reading history.
- **Search:** verse references, Sanskrit, transliteration (accents optional), Hindi, English, word
  meanings, and your own notes and collections.
- **Audio:** play a verse or a whole chapter with auto-advance, repeat, and 0.75x to 1.5x speed. Sanskrit,
  Hindi or English track.

### Known gaps

- **Audio is a placeholder.** It uses the phone's text-to-speech engine (`expo-speech`). Licensed human
  recordings are pending. When they arrive, only `src/lib/audio.ts` changes. Background playback and
  lock-screen controls come with real audio files.
- Topic discovery currently runs a word search; curated, attributed topic lists are Phase 3.
- Accounts, sync and notifications are Phase 2 / 3.

## Content

`content/gita.json` is generated from the public-domain [gita/gita](https://github.com/gita/gita)
dataset (The Unlicense) by `npm run build:content`. Sanskrit, transliteration and word meanings are kept
exactly as published (only surrounding whitespace trimmed). The `।।2.47।।` prefix is removed from translations
because the app shows the verse number. Every verse has a stable id such as `BG2.47`, and all personal data
refers to that id, not to translated text.

Before a store release, confirm distribution rights for each translation with its publisher.

## Develop

```bash
npm install
npx expo start          # then press "a" for an Android emulator, or scan with Expo Go
npm test                # unit tests for content, search and saved data
npm run typecheck
npm run lint
```

Build an Android app with EAS: `npx eas-cli@latest build --platform android` (needs an Expo account).

## Layout

```
content/gita.json        bundled scripture text (generated)
scripts/build-content.mjs  builds it from gita/gita
src/app/                 screens (Expo Router): tabs, chapter/[n], verse/[id], collection/[id], player
src/components/          UI kit, icons, ornaments, bottom sheets
src/lib/content.ts       verse and chapter lookups
src/lib/store.ts         personal data (zustand + AsyncStorage), progress helpers
src/lib/search.ts        search
src/lib/audio.ts         playback (text-to-speech for now)
src/lib/theme.ts         Light / Sepia / Dark palettes, fonts
```
