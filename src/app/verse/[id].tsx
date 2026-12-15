import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CollectionsSheet, NoteSheet } from '@/components/sheets';
import { Icon, type IconName } from '@/components/icons';
import { usePalette, useReadingSize } from '@/components/theme';
import { Chip, IconButton, OrnamentLabel, Txt, styles } from '@/components/ui';
import { RATES, TRACK_LABELS, useAudio } from '@/lib/audio';
import { adjacentVerse, getChapter, getVerse, lines, shortRef } from '@/lib/content';
import { FONT_SIZES, fonts, type ThemeName } from '@/lib/theme';
import { useStore } from '@/lib/store';

const THEMES: ThemeName[] = ['light', 'sepia', 'dark'];
const AUTO_READ_MS = 4000;

export default function VerseReader() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const verse = getVerse(id);
  const p = usePalette();
  const base = useReadingSize();
  const insets = useSafeAreaInsets();

  const prefs = useStore((s) => s.prefs);
  const setPrefs = useStore((s) => s.setPrefs);
  const isRead = useStore((s) => !!s.read[id]);
  const bookmarked = useStore((s) => s.bookmarks.some((b) => b.target === id));
  const liked = useStore((s) => !!s.favorites[id]);
  const note = useStore((s) => s.notes[id]);
  const inCollections = useStore((s) => s.collections.filter((c) => c.verseIds.includes(id)).length);
  const { openVerse, markRead, setRead, toggleBookmark, toggleFavorite } = useStore.getState();

  const audio = useAudio();
  const [sheet, setSheet] = useState<'collections' | 'note' | null>(null);

  useEffect(() => {
    if (!verse) return;
    openVerse(verse.id);
    const t = setTimeout(() => markRead(verse.id), AUTO_READ_MS);
    return () => clearTimeout(t);
  }, [verse?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!verse) {
    return (
      <View style={[styles.flex, { backgroundColor: p.bg, alignItems: 'center', justifyContent: 'center' }]}>
        <Txt>Verse not found.</Txt>
      </View>
    );
  }

  const chapter = getChapter(verse.chapter)!;
  const prev = adjacentVerse(verse.id, -1);
  const next = adjacentVerse(verse.id, 1);
  const go = (target?: { id: string }) => target && router.replace(`/verse/${target.id}`);

  const showHi = prefs.translation !== 'en';
  const showEn = prefs.translation !== 'hi';
  const audioHere = audio.verseId === verse.id;
  const playingHere = audioHere && audio.playing;

  const actions: { icon: IconName; label: string; on: boolean; color: string; onPress: () => void }[] = [
    { icon: 'bookmark', label: 'Bookmark', on: bookmarked, color: p.saffron, onPress: () => toggleBookmark(verse.id) },
    { icon: 'heart', label: 'Favorite', on: liked, color: p.heart, onPress: () => toggleFavorite(verse.id) },
    { icon: 'folder', label: inCollections ? `In ${inCollections}` : 'Collect', on: inCollections > 0, color: p.teal, onPress: () => setSheet('collections') },
    { icon: 'pen', label: note ? 'My note' : 'Note', on: !!note, color: p.teal, onPress: () => setSheet('note') },
    { icon: 'check', label: isRead ? 'Read' : 'Mark read', on: isRead, color: p.teal, onPress: () => setRead(verse.id, !isRead) },
  ];

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      {/* Header */}
      <View style={[styles.rowCenter, { paddingTop: insets.top + 4, paddingHorizontal: 8, gap: 2 }]}>
        <IconButton icon="back" label="Back" onPress={() => (router.canGoBack() ? router.back() : router.replace(`/chapter/${verse.chapter}`))} />
        <Pressable style={{ flex: 1 }} onPress={() => router.push(`/chapter/${verse.chapter}`)} accessibilityRole="link">
          <Txt variant="small" muted numberOfLines={1}>{chapter.nameTransliterated} · {verse.verse} of {chapter.verseCount}</Txt>
        </Pressable>
        <Pressable onPress={() => setPrefs({ fontSizeIndex: (prefs.fontSizeIndex + 1) % FONT_SIZES.length })}
          accessibilityRole="button" accessibilityLabel={`Text size ${base}`} style={styles.iconBtn}>
          <Txt style={{ fontFamily: fonts.uiMedium, fontSize: 17 }}>Aa</Txt>
        </Pressable>
        <IconButton icon="moon" label={`Reading theme: ${prefs.theme}`}
          onPress={() => setPrefs({ theme: THEMES[(THEMES.indexOf(prefs.theme) + 1) % THEMES.length] })} />
      </View>

      {/* Reading controls */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 10, gap: 6 }}>
        <Chip label="हिन्दी" active={prefs.translation === 'hi'} onPress={() => setPrefs({ translation: 'hi' })} />
        <Chip label="English" active={prefs.translation === 'en'} onPress={() => setPrefs({ translation: 'en' })} />
        <Chip label="Both" active={prefs.translation === 'both'} onPress={() => setPrefs({ translation: 'both' })} />
        <Chip label="Roman" active={prefs.showTransliteration} onPress={() => setPrefs({ showTransliteration: !prefs.showTransliteration })} />
        <Chip label="Word meanings" active={prefs.showWordMeanings} onPress={() => setPrefs({ showWordMeanings: !prefs.showWordMeanings })} />
      </ScrollView>

      {/* Verse */}
      <ScrollView contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 8, paddingBottom: 24, gap: 20, alignItems: 'center' }}>
        <Txt variant="title" style={{ lineHeight: 34 }} accessibilityRole="header">{shortRef(verse.id)}</Txt>
        <Txt color={p.saffron} selectable style={{ textAlign: 'center', fontFamily: fonts.sanskrit, fontSize: base + 6, lineHeight: (base + 6) * 1.8 }}>
          {lines(verse.sanskrit).join('\n')}
        </Txt>

        {prefs.showTransliteration ? (
          <View style={{ gap: 10, alignItems: 'center' }}>
            <OrnamentLabel>TRANSLITERATION</OrnamentLabel>
            <Txt selectable style={{ textAlign: 'center', fontFamily: fonts.displayItalic, fontSize: base + 2, lineHeight: (base + 2) * 1.5 }}>
              {lines(verse.transliteration).join('\n')}
            </Txt>
          </View>
        ) : null}

        {prefs.showWordMeanings ? (
          <View style={{ gap: 10, alignItems: 'center' }}>
            <OrnamentLabel>WORD MEANINGS</OrnamentLabel>
            <Txt selectable style={{ textAlign: 'center', fontSize: base - 2, lineHeight: (base - 2) * 1.7 }}>{verse.wordMeanings}</Txt>
          </View>
        ) : null}

        {showHi ? (
          <View style={{ gap: 10, alignItems: 'center' }}>
            <OrnamentLabel devanagari>हिन्दी अनुवाद</OrnamentLabel>
            <Txt selectable style={{ textAlign: 'center', fontFamily: fonts.hindi, fontSize: base, lineHeight: base * 1.75 }}>{verse.translations.hi}</Txt>
            <Txt variant="caption" muted>Swami Ramsukhdas</Txt>
          </View>
        ) : null}

        {showEn ? (
          <View style={{ gap: 10, alignItems: 'center' }}>
            <OrnamentLabel>TRANSLATION</OrnamentLabel>
            <Txt selectable style={{ textAlign: 'center', fontFamily: fonts.displaySemi, fontSize: base + 3, lineHeight: (base + 3) * 1.45 }}>{verse.translations.en}</Txt>
            <Txt variant="caption" muted>Swami Sivananda</Txt>
          </View>
        ) : null}

        {note ? (
          <Pressable onPress={() => setSheet('note')} accessibilityRole="button" accessibilityLabel="Edit my reflection"
            style={{ alignSelf: 'stretch', padding: 14, borderRadius: 16, backgroundColor: p.tealBg, gap: 6 }}>
            <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
              <Txt variant="caption" color={p.teal} style={{ fontFamily: fonts.uiBold }}>
                My reflection · {new Date(note.updatedAt).toLocaleDateString()}
              </Txt>
              <Txt variant="caption" color={p.teal} style={{ fontFamily: fonts.uiBold }}>Edit</Txt>
            </View>
            <Txt>{note.text}</Txt>
          </Pressable>
        ) : null}
      </ScrollView>

      {/* Actions */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 8, borderTopWidth: 1, borderTopColor: p.line }}>
        {actions.map((a) => (
          <Pressable key={a.icon} onPress={a.onPress} accessibilityRole="button" accessibilityLabel={a.label} accessibilityState={{ selected: a.on }}
            style={{ flex: 1, height: 54, alignItems: 'center', justifyContent: 'center', gap: 3 }}>
            <Icon name={a.icon} size={20} color={a.on ? a.color : p.ink} filled={a.on && a.icon !== 'folder' && a.icon !== 'pen'} />
            <Txt variant="caption" color={a.on ? a.color : p.ink} style={{ fontSize: 11 }}>{a.label}</Txt>
          </Pressable>
        ))}
      </View>

      {/* Inline audio + verse stepper */}
      <View style={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: insets.bottom + 10, borderTopWidth: 1, borderTopColor: p.line, backgroundColor: p.surface, gap: 8 }}>
        <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
          <Pressable onPress={() => setPrefs({ playbackRate: RATES[(RATES.indexOf(prefs.playbackRate as (typeof RATES)[number]) + 1) % RATES.length] })}
            accessibilityRole="button" accessibilityLabel="Change audio speed" style={{ width: 72 }}>
            <Txt variant="small" style={{ fontFamily: fonts.uiBold }}>{TRACK_LABELS[prefs.audioTrack]}</Txt>
            <Txt variant="caption" muted>{prefs.playbackRate}x</Txt>
          </Pressable>
          <View style={[styles.rowCenter, { gap: 10 }]}>
            <IconButton icon="skipBack" size={20} label="Play previous verse" onPress={() => prev && (audio.play(prev.id), go(prev))} />
            <Pressable onPress={() => (audioHere ? audio.toggle() : audio.play(verse.id))} accessibilityRole="button"
              accessibilityLabel={playingHere ? 'Pause' : 'Play this verse'}
              style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: p.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={playingHere ? 'pause' : 'play'} size={20} color={p.bg} />
            </Pressable>
            <IconButton icon="skipForward" size={20} label="Play next verse" onPress={() => next && (audio.play(next.id), go(next))} />
          </View>
          <View style={{ width: 72, alignItems: 'flex-end' }}>
            <IconButton icon="chevronUp" label="Open full player" onPress={() => { if (!audioHere) audio.play(verse.id); router.push('/player'); }} />
          </View>
        </View>
        <View style={[styles.rowCenter, { height: 44, borderRadius: 22, borderWidth: 1, borderColor: p.line, justifyContent: 'space-between', paddingHorizontal: 2 }]}>
          <IconButton icon="chevronLeft" size={18} label="Previous verse" onPress={() => go(prev)} disabled={!prev} />
          <Txt variant="small" style={{ fontFamily: fonts.uiBold }}>Chapter {verse.chapter} · Verse {verse.verse}</Txt>
          <IconButton icon="chevronRight" size={18} label="Next verse" onPress={() => go(next)} disabled={!next} />
        </View>
      </View>

      <CollectionsSheet visible={sheet === 'collections'} verseId={verse.id} onClose={() => setSheet(null)} />
      {sheet === 'note' ? <NoteSheet visible verseId={verse.id} onClose={() => setSheet(null)} /> : null}
    </View>
  );
}
