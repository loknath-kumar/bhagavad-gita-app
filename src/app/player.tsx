import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { IconButton, Txt, styles } from '@/components/ui';
import { RATES, TRACK_LABELS, useAudio } from '@/lib/audio';
import { adjacentVerse, getChapter, getVerse, lines } from '@/lib/content';
import { useStore, type AudioTrack } from '@/lib/store';
import { fonts } from '@/lib/theme';

const C = { bg: '#1C1510', card: '#2A2019', line: '#3A2E24', ink: '#F2E9D8', muted: '#BFAE92', gold: '#E2C27A' };

export default function Player() {
  const insets = useSafeAreaInsets();
  const audio = useAudio();
  const prefs = useStore((s) => s.prefs);
  const setPrefs = useStore((s) => s.setPrefs);
  const verse = audio.verseId ? getVerse(audio.verseId) : undefined;
  const chapter = verse && getChapter(verse.chapter);
  const next = verse && adjacentVerse(verse.id, 1);

  const setTrack = (t: AudioTrack) => {
    setPrefs({ audioTrack: t });
    if (verse && audio.playing) setTimeout(() => audio.play(verse.id), 0);
  };
  const nextRate = () => setPrefs({ playbackRate: RATES[(RATES.indexOf(prefs.playbackRate as (typeof RATES)[number]) + 1) % RATES.length] });

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 20, paddingHorizontal: 20, gap: 16 }}>
      <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
        <IconButton icon="chevronDown" label="Close player" color={C.ink} onPress={() => router.back()} />
        <View style={{ alignItems: 'center' }}>
          <Txt variant="label" color={C.muted}>{verse ? `Playing chapter ${verse.chapter}` : 'Nothing playing'}</Txt>
          {chapter ? <Txt variant="subheading" color={C.ink}>{chapter.nameTransliterated}</Txt> : null}
        </View>
        <View style={{ width: 44 }} />
      </View>

      <View style={{ flexDirection: 'row', padding: 4, borderRadius: 14, backgroundColor: C.card, gap: 4 }}>
        {(Object.keys(TRACK_LABELS) as AudioTrack[]).map((t) => {
          const on = prefs.audioTrack === t;
          return (
            <Pressable key={t} onPress={() => setTrack(t)} accessibilityRole="button" accessibilityState={{ selected: on }}
              style={{ flex: 1, height: 40, borderRadius: 10, backgroundColor: on ? C.gold : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
              <Txt variant="small" color={on ? C.bg : C.ink} style={{ fontFamily: fonts.uiBold }}>{TRACK_LABELS[t]}</Txt>
            </Pressable>
          );
        })}
      </View>

      <Pressable onPress={() => verse && router.push(`/verse/${verse.id}`)} accessibilityRole="link"
        style={{ flex: 1, borderRadius: 24, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, padding: 20, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        {verse ? (
          <>
            <Txt variant="label" color={C.gold}>Verse {verse.verse} of {chapter?.verseCount}</Txt>
            <Txt color={C.ink} style={{ textAlign: 'center', fontFamily: fonts.sanskrit, fontSize: 22, lineHeight: 38 }}>{lines(verse.sanskrit).join('\n')}</Txt>
            {prefs.audioTrack === 'sa' ? (
              <Txt color={C.muted} style={{ textAlign: 'center', fontFamily: fonts.displayItalic, fontSize: 17, lineHeight: 24 }}>{lines(verse.transliteration).join('\n')}</Txt>
            ) : (
              <Txt color={C.muted} style={{ textAlign: 'center', fontFamily: prefs.audioTrack === 'hi' ? fonts.hindi : fonts.displaySemi, fontSize: 16, lineHeight: 26 }} numberOfLines={6}>
                {verse.translations[prefs.audioTrack]}
              </Txt>
            )}
            <Txt variant="caption" color={C.muted}>Voice: device text-to-speech (placeholder)</Txt>
          </>
        ) : (
          <Txt color={C.muted}>Open a verse and press play.</Txt>
        )}
      </Pressable>

      <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
        <Pressable onPress={() => audio.setRepeat(!audio.repeat)} accessibilityRole="button" accessibilityLabel="Repeat current verse" accessibilityState={{ selected: audio.repeat }}
          style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: audio.repeat ? C.gold : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="repeat" size={20} color={audio.repeat ? C.bg : C.ink} />
        </Pressable>
        <IconButton icon="skipBack" size={26} color={C.ink} label="Previous verse" onPress={audio.previous} />
        <Pressable onPress={() => (verse ? audio.toggle() : undefined)} accessibilityRole="button" accessibilityLabel={audio.playing ? 'Pause' : 'Play'}
          style={{ width: 76, height: 76, borderRadius: 38, backgroundColor: C.gold, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={audio.playing ? 'pause' : 'play'} size={28} color={C.bg} />
        </Pressable>
        <IconButton icon="skipForward" size={26} color={C.ink} label="Next verse" onPress={audio.next} />
        <Pressable onPress={nextRate} accessibilityRole="button" accessibilityLabel={`Playback speed ${prefs.playbackRate}x`}
          style={{ width: 48, height: 48, borderRadius: 24, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <Txt variant="small" color={C.ink} style={{ fontFamily: fonts.uiBold }}>{prefs.playbackRate}x</Txt>
        </Pressable>
      </View>

      <View style={[styles.rowCenter, { gap: 8 }]}>
        <Pressable onPress={() => setPrefs({ autoAdvance: !prefs.autoAdvance })} accessibilityRole="switch" accessibilityState={{ checked: prefs.autoAdvance }}
          style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: prefs.autoAdvance ? C.gold : C.line, alignItems: 'center', justifyContent: 'center' }}>
          <Txt variant="small" color={C.ink}>Auto-advance {prefs.autoAdvance ? 'on' : 'off'}</Txt>
        </Pressable>
        <View style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' }}>
          <Txt variant="small" color={C.ink}>{!verse ? 'Nothing queued' : next ? `Up next: ${next.chapter}.${next.verse}` : 'End of the Gita'}</Txt>
        </View>
      </View>
    </View>
  );
}
