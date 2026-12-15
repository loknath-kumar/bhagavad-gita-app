import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';

import { Icon } from '@/components/icons';
import { usePalette } from '@/components/theme';
import { Button, Card, EmptyState, Screen, Txt, styles } from '@/components/ui';
import { getChapter, getVerse, shortRef } from '@/lib/content';
import { useStore } from '@/lib/store';
import { fonts } from '@/lib/theme';

type Tab = 'bookmarks' | 'favorites' | 'collections' | 'notes' | 'history';
const TABS: [Tab, string][] = [
  ['bookmarks', 'Bookmarks'], ['favorites', 'Favorites'], ['collections', 'Collections'], ['notes', 'Notes'], ['history', 'History'],
];

type Item = { key: string; target: string; at: string; note?: string };

export default function Library() {
  const p = usePalette();
  const [tab, setTab] = useState<Tab>('bookmarks');
  const [byChapter, setByChapter] = useState(false);
  const [newName, setNewName] = useState('');
  const s = useStore();

  let items: Item[] = [];
  if (tab === 'bookmarks') items = s.bookmarks.map((b) => ({ key: b.target, target: b.target, at: b.createdAt, note: b.note }));
  if (tab === 'favorites') items = Object.entries(s.favorites).map(([id, at]) => ({ key: id, target: id, at }));
  if (tab === 'notes') items = Object.values(s.notes).map((n) => ({ key: n.verseId, target: n.verseId, at: n.updatedAt, note: n.text }));
  if (tab === 'history') items = s.history.map((h) => ({ key: h.verseId, target: h.verseId, at: h.at }));

  const order = (t: string) => {
    const m = /^(?:BG|CH)(\d+)(?:\.(\d+))?$/.exec(t);
    return m ? Number(m[1]) * 1000 + Number(m[2] ?? 0) : 0;
  };
  items.sort(byChapter && tab !== 'history' ? (a, b) => order(a.target) - order(b.target) : (a, b) => b.at.localeCompare(a.at));

  return (
    <Screen>
      <Txt variant="title" accessibilityRole="header">My Library</Txt>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 18 }} style={{ marginTop: -8 }}>
        {TABS.map(([id, label]) => (
          <Pressable key={id} onPress={() => setTab(id)} accessibilityRole="tab" accessibilityState={{ selected: tab === id }}
            style={{ height: 44, justifyContent: 'center', borderBottomWidth: 2, borderBottomColor: tab === id ? p.gold : 'transparent' }}>
            <Txt variant="body" muted={tab !== id} style={{ fontFamily: fonts.uiBold }}>{label}</Txt>
          </Pressable>
        ))}
      </ScrollView>

      {tab === 'collections' ? (
        <View style={{ gap: 12 }}>
          <View style={[styles.rowCenter, { gap: 8 }]}>
            <TextInput value={newName} onChangeText={setNewName} placeholder="New collection" placeholderTextColor={p.muted} accessibilityLabel="New collection name"
              style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: p.line, backgroundColor: p.surface, paddingHorizontal: 12, color: p.ink, fontFamily: fonts.ui }} />
            <Button label="Create" icon="plus" onPress={() => { if (newName.trim()) { s.createCollection(newName); setNewName(''); } }} />
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {s.collections.map((c) => (
              <Card key={c.id} onPress={() => router.push(`/collection/${c.id}`)} style={{ width: '48%', borderRadius: 18, gap: 10 }}>
                <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: p.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name="folder" size={18} color={p.goldText} />
                </View>
                <View>
                  <Txt variant="subheading">{c.name}</Txt>
                  <Txt variant="caption" muted>{c.verseIds.length} verses</Txt>
                </View>
              </Card>
            ))}
          </View>
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          {items.length > 0 && tab !== 'history' ? (
            <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
              <Txt variant="small" muted>{items.length} saved</Txt>
              <Pressable onPress={() => setByChapter(!byChapter)} accessibilityRole="button"
                style={{ height: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: p.line, backgroundColor: p.surface, justifyContent: 'center' }}>
                <Txt variant="small">Sort: {byChapter ? 'Chapter' : 'Recent'}</Txt>
              </Pressable>
            </View>
          ) : null}
          {items.length === 0 ? (
            <EmptyState
              title={{ bookmarks: 'No bookmarks yet', favorites: 'No favorites yet', notes: 'No reflections yet', history: 'Nothing read yet', collections: '' }[tab]}
              body={{
                bookmarks: 'Tap the bookmark icon on a verse or chapter to come back to it later.',
                favorites: 'Tap the heart on a verse that means something to you.',
                notes: 'Write your own thoughts on any verse. They stay private to you.',
                history: 'Verses you open will appear here.',
                collections: '',
              }[tab]}
            />
          ) : null}
          {items.map((it) => {
            const isChapter = it.target.startsWith('CH');
            const chapter = isChapter ? getChapter(Number(it.target.slice(2))) : undefined;
            const v = isChapter ? undefined : getVerse(it.target);
            return (
              <Card key={it.key} onPress={() => router.push(isChapter ? `/chapter/${chapter?.number}` : `/verse/${it.target}`)}>
                <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
                  <Txt variant="caption" color={p.goldText} style={{ fontFamily: fonts.uiBold }}>
                    {isChapter ? `Chapter ${chapter?.number}` : `Chapter ${v?.chapter} · Verse ${v?.verse}`}
                  </Txt>
                  <Txt variant="caption" muted>{new Date(it.at).toLocaleDateString()}</Txt>
                </View>
                <Txt numberOfLines={2}>{isChapter ? chapter?.nameTransliterated : v?.translations.en}</Txt>
                {it.note ? (
                  <Txt variant="small" color={p.teal} style={{ padding: 8, borderRadius: 10, backgroundColor: p.tealBg, overflow: 'hidden' }}>{it.note}</Txt>
                ) : null}
                {tab === 'bookmarks' && !isChapter ? null : null}
              </Card>
            );
          })}
          {tab === 'history' && items.length > 0 ? <Txt variant="caption" muted>Showing the last {items.length} verses opened ({shortRef(items[0].target)} most recent).</Txt> : null}
        </View>
      )}
    </Screen>
  );
}
