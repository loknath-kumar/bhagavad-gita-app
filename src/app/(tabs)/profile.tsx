import { Alert, Linking, Pressable, View } from 'react-native';

import { usePalette } from '@/components/theme';
import { SettingRow, Screen, Txt, styles } from '@/components/ui';
import { RATES, TRACK_LABELS } from '@/lib/audio';
import { source } from '@/lib/content';
import { useShallow } from 'zustand/react/shallow';

import { useStore, type AudioTrack, type TranslationMode } from '@/lib/store';
import { FONT_SIZES, fonts, palettes, type ThemeName } from '@/lib/theme';

const THEMES: [ThemeName, string][] = [['light', 'Light'], ['sepia', 'Sepia'], ['dark', 'Dark']];
const TRANSLATIONS: [TranslationMode, string][] = [['both', 'Hindi + English'], ['hi', 'Hindi'], ['en', 'English']];

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  const p = usePalette();
  return (
    <View style={{ gap: 6 }}>
      <Txt variant="label" color={p.goldText} style={{ marginLeft: 4 }} accessibilityRole="header">{title}</Txt>
      <View style={{ backgroundColor: p.surface, borderWidth: 1, borderColor: p.line, borderRadius: 16, overflow: 'hidden' }}>{children}</View>
    </View>
  );
}

const cycle = <T,>(list: readonly T[], current: T) => list[(list.indexOf(current) + 1) % list.length];

export default function Profile() {
  const p = usePalette();
  const prefs = useStore((s) => s.prefs);
  const setPrefs = useStore((s) => s.setPrefs);
  const counts = useStore(useShallow((s) => ({
    read: Object.keys(s.read).length,
    notes: Object.keys(s.notes).length,
    bookmarks: s.bookmarks.length,
  })));

  const eraseAll = () =>
    Alert.alert('Delete all my data?', 'This removes your progress, bookmarks, favorites, collections and notes from this phone. It cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await useStore.persist.clearStorage(); useStore.setState(useStore.getInitialState(), true); } },
    ]);

  return (
    <Screen>
      <Txt variant="title" accessibilityRole="header">Profile</Txt>

      <View style={{ backgroundColor: p.hero, borderRadius: 20, padding: 18, gap: 8 }}>
        <Txt color={p.heroInk} style={{ fontFamily: fonts.uiBold, fontSize: 15 }}>Reading as a guest</Txt>
        <Txt variant="small" color={p.heroMuted}>
          Everything is saved on this phone: {counts.read} verses read, {counts.bookmarks} bookmarks, {counts.notes} notes.
          Accounts and sync across devices arrive in the next phase, and your guest data will move with you.
        </Txt>
      </View>

      <Group title="Appearance">
        <View style={{ padding: 16, gap: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
            {THEMES.map(([id, label]) => {
              const on = prefs.theme === id;
              return (
                <Pressable key={id} onPress={() => setPrefs({ theme: id })} accessibilityRole="radio" accessibilityState={{ selected: on }} accessibilityLabel={`${label} theme`}
                  style={{ alignItems: 'center', gap: 6 }}>
                  <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: palettes[id].bg, borderWidth: on ? 3 : 1, borderColor: on ? p.saffron : p.line, alignItems: 'center', justifyContent: 'center' }}>
                    <Txt color={palettes[id].ink} style={{ fontFamily: fonts.uiMedium, fontSize: 16 }}>Aa</Txt>
                  </View>
                  <Txt variant="small" color={on ? p.saffron : p.muted} style={{ fontFamily: fonts.uiBold }}>{label}</Txt>
                </Pressable>
              );
            })}
          </View>
          <View style={{ gap: 8 }}>
            <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
              <Txt>Font size</Txt>
              <Txt color={p.saffron} style={{ fontFamily: fonts.uiBold }}>{FONT_SIZES[prefs.fontSizeIndex]}</Txt>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', height: 36 }}>
              {FONT_SIZES.map((size, i) => (
                <Pressable key={size} onPress={() => setPrefs({ fontSizeIndex: i })} accessibilityRole="radio" accessibilityLabel={`Font size ${size}`}
                  accessibilityState={{ selected: prefs.fontSizeIndex === i }} style={{ flex: 1, height: 36, alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: i === prefs.fontSizeIndex ? 22 : 8, height: i === prefs.fontSizeIndex ? 22 : 8, borderRadius: 11, backgroundColor: i <= prefs.fontSizeIndex ? p.gold : p.line }} />
                </Pressable>
              ))}
            </View>
            <View style={{ borderWidth: 1, borderColor: p.line, borderRadius: 12, padding: 12, gap: 4, backgroundColor: p.bg }}>
              <Txt variant="caption" muted>Preview / पूर्वावलोकन</Txt>
              <Txt style={{ fontFamily: fonts.hindi, fontSize: FONT_SIZES[prefs.fontSizeIndex], lineHeight: FONT_SIZES[prefs.fontSizeIndex] * 1.6 }}>
                कर्तव्य-कर्म करनेमें ही तेरा अधिकार है, फलोंमें कभी नहीं।
              </Txt>
            </View>
          </View>
        </View>
      </Group>

      <Group title="Reading">
        <SettingRow first label="Translation" value={TRANSLATIONS.find(([id]) => id === prefs.translation)?.[1]}
          onPress={() => setPrefs({ translation: cycle(TRANSLATIONS.map(([id]) => id), prefs.translation) })} />
        <SettingRow label="Show transliteration" toggle={prefs.showTransliteration} onToggle={(v) => setPrefs({ showTransliteration: v })} />
        <SettingRow label="Show word meanings" toggle={prefs.showWordMeanings} onToggle={(v) => setPrefs({ showWordMeanings: v })} />
      </Group>

      <Group title="Audio">
        <SettingRow first label="Default track" value={TRACK_LABELS[prefs.audioTrack]}
          onPress={() => setPrefs({ audioTrack: cycle(Object.keys(TRACK_LABELS) as AudioTrack[], prefs.audioTrack) })} />
        <SettingRow label="Default speed" value={`${prefs.playbackRate}x`}
          onPress={() => setPrefs({ playbackRate: cycle(RATES as readonly number[], prefs.playbackRate) })} />
        <SettingRow label="Auto-advance to next verse" toggle={prefs.autoAdvance} onToggle={(v) => setPrefs({ autoAdvance: v })} />
        <SettingRow label="Voice" value="Device voice (placeholder)" />
      </Group>

      <Group title="About">
        <SettingRow first label="Text source" value={source.name} onPress={() => Linking.openURL(source.url)} />
        <SettingRow label="Licence" value="Public domain" />
        <SettingRow label="Hindi translation" value={source.translations.hi} />
        <SettingRow label="English translation" value={source.translations.en} />
      </Group>

      <Group title="Data & privacy">
        <SettingRow first label="Delete all my data" onPress={eraseAll} />
      </Group>
      <Txt variant="caption" muted style={{ textAlign: 'center' }}>Notes and collections are private to you. No ads.</Txt>
    </Screen>
  );
}
