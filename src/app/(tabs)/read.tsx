import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePalette } from '@/components/theme';
import { Button, ProgressBar, Txt, styles } from '@/components/ui';
import { chapters, TOTAL_VERSES } from '@/lib/content';
import { parseReference } from '@/lib/search';
import { chapterProgress, useStore } from '@/lib/store';
import { fonts } from '@/lib/theme';

export default function Read() {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const read = useStore((s) => s.read);
  const [jump, setJump] = useState('');
  const [error, setError] = useState('');

  const go = () => {
    const id = parseReference(jump);
    if (!id) return setError('Try a reference like 2.47');
    setError('');
    setJump('');
    router.push(`/verse/${id}`);
  };

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 12, gap: 12, borderBottomWidth: 1, borderBottomColor: p.line }}>
        <View>
          <Txt variant="title" accessibilityRole="header">Read</Txt>
          <Txt variant="small" muted>18 chapters · {TOTAL_VERSES} verses · {Object.keys(read).length} read</Txt>
        </View>
        <View style={[styles.rowCenter, { gap: 8 }]}>
          <TextInput value={jump} onChangeText={setJump} onSubmitEditing={go} placeholder="Jump to verse, e.g. 2.47"
            placeholderTextColor={p.muted} keyboardType="numbers-and-punctuation" returnKeyType="go"
            accessibilityLabel="Jump to verse"
            style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: p.line, backgroundColor: p.surface, paddingHorizontal: 12, color: p.ink, fontFamily: fonts.ui, fontSize: 14 }} />
          <Button label="Go" onPress={go} />
        </View>
        {error ? <Txt variant="caption" color={p.heart}>{error}</Txt> : null}
      </View>
      <FlatList
        data={chapters}
        keyExtractor={(c) => String(c.number)}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        renderItem={({ item: c }) => {
          const pr = chapterProgress(read, c.number);
          return (
            <Pressable onPress={() => router.push(`/chapter/${c.number}`)} accessibilityRole="button"
              accessibilityLabel={`Chapter ${c.number}, ${c.nameTransliterated}, ${pr.done} of ${pr.total} read`}
              style={{ flexDirection: 'row', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: p.line, alignItems: 'center' }}>
              <View style={{ width: 46, height: 46, borderRadius: 12, backgroundColor: p.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                <Txt variant="heading" color={p.goldText} style={{ fontSize: 24 }}>{c.number}</Txt>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
                  <Txt variant="subheading" numberOfLines={1} style={{ flex: 1 }}>{c.nameTransliterated}</Txt>
                  <Txt variant="caption" color={pr.complete ? p.teal : pr.done ? p.goldText : p.muted} style={{ fontFamily: fonts.uiBold }}>
                    {pr.complete ? 'Completed' : pr.done ? `${pr.done} / ${pr.total}` : `${pr.total} verses`}
                  </Txt>
                </View>
                <Txt variant="small" muted style={{ fontFamily: fonts.hindi }} numberOfLines={1}>{c.name} · {c.nameTranslation}</Txt>
                <View style={{ marginTop: 4 }}>
                  <ProgressBar value={pr.done / pr.total} height={4} color={pr.complete ? p.teal : p.gold} />
                </View>
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
}
