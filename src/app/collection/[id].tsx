import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, TextInput, View } from 'react-native';

import { usePalette } from '@/components/theme';
import { Button, Card, EmptyState, IconButton, Screen, Txt, styles } from '@/components/ui';
import { getVerse } from '@/lib/content';
import { useStore } from '@/lib/store';
import { fonts } from '@/lib/theme';

export default function CollectionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const p = usePalette();
  const c = useStore((s) => s.collections.find((x) => x.id === id));
  const { renameCollection, deleteCollection, toggleInCollection, moveInCollection } = useStore.getState();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(c?.name ?? '');
  const [desc, setDesc] = useState(c?.description ?? '');
  if (!c) return null;

  const confirmDelete = () =>
    Alert.alert('Delete collection?', `"${c.name}" will be removed. The verses themselves stay in the Gita.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => { deleteCollection(c.id); router.back(); } },
    ]);

  const input = { height: 44, borderRadius: 12, borderWidth: 1, borderColor: p.line, backgroundColor: p.surface, paddingHorizontal: 12, color: p.ink, fontFamily: fonts.ui };

  return (
    <Screen>
      <View style={[styles.rowCenter, { justifyContent: 'space-between', marginLeft: -12 }]}>
        <IconButton icon="back" label="Back" onPress={() => router.back()} />
        <View style={styles.rowCenter}>
          <IconButton icon="pen" label="Rename collection" onPress={() => setEditing(!editing)} />
          <IconButton icon="trash" label="Delete collection" color={p.heart} onPress={confirmDelete} />
        </View>
      </View>
      {editing ? (
        <View style={{ gap: 8 }}>
          <TextInput value={name} onChangeText={setName} style={input} accessibilityLabel="Collection name" />
          <TextInput value={desc} onChangeText={setDesc} placeholder="Description (optional)" placeholderTextColor={p.muted} style={input} accessibilityLabel="Description" />
          <Button label="Save" onPress={() => { renameCollection(c.id, name, desc.trim() || undefined); setEditing(false); }} />
        </View>
      ) : (
        <View>
          <Txt variant="title" accessibilityRole="header">{c.name}</Txt>
          {c.description ? <Txt muted>{c.description}</Txt> : null}
          <Txt variant="small" muted>{c.verseIds.length} verses</Txt>
        </View>
      )}
      {c.verseIds.length === 0 ? <EmptyState title="No verses yet" body="Open any verse and tap Collect to add it here." /> : null}
      {c.verseIds.map((vid, i) => {
        const v = getVerse(vid);
        if (!v) return null;
        return (
          <Card key={vid} onPress={() => router.push(`/verse/${vid}`)}>
            <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
              <Txt variant="caption" color={p.goldText} style={{ fontFamily: fonts.uiBold }}>Chapter {v.chapter} · Verse {v.verse}</Txt>
              <View style={styles.rowCenter}>
                <IconButton icon="arrowUp" size={18} label="Move up" disabled={i === 0} onPress={() => moveInCollection(c.id, vid, -1)} style={{ width: 36, height: 36 }} />
                <IconButton icon="arrowDown" size={18} label="Move down" disabled={i === c.verseIds.length - 1} onPress={() => moveInCollection(c.id, vid, 1)} style={{ width: 36, height: 36 }} />
                <IconButton icon="close" size={18} label="Remove from collection" onPress={() => toggleInCollection(c.id, vid)} style={{ width: 36, height: 36 }} />
              </View>
            </View>
            <Pressable onPress={() => router.push(`/verse/${vid}`)}>
              <Txt numberOfLines={3}>{v.translations.en}</Txt>
            </Pressable>
          </Card>
        );
      })}
    </Screen>
  );
}
