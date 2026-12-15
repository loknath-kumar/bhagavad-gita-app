import { router } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/icons';
import { usePalette } from '@/components/theme';
import { Card, Chip, EmptyState, Screen, SectionHeader, Txt, styles } from '@/components/ui';
import { search, type SearchScope } from '@/lib/search';
import { useStore } from '@/lib/store';
import { fonts } from '@/lib/theme';

const SCOPES: [SearchScope, string][] = [
  ['all', 'All'], ['sanskrit', 'Sanskrit'], ['hindi', 'हिन्दी'], ['english', 'English'], ['mine', 'My notes & collections'],
];
const TOPICS = ['Anger', 'Fear', 'Stress', 'Discipline', 'Karma', 'Happiness', 'Peace', 'Self-control', 'Knowledge', 'Devotion'];

export default function Explore() {
  const p = usePalette();
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<SearchScope>('all');
  const deferred = useDeferredValue(query);
  const notes = useStore((s) => s.notes);
  const collections = useStore((s) => s.collections);
  const results = useMemo(() => search(deferred, scope, { notes, collections }), [deferred, scope, notes, collections]);

  return (
    <Screen>
      <Txt variant="title" accessibilityRole="header">Explore</Txt>
      <View style={[styles.rowCenter, { height: 48, borderRadius: 14, borderWidth: 1, borderColor: query ? p.gold : p.line, backgroundColor: p.surface, paddingHorizontal: 14, gap: 10, marginTop: -8 }]}>
        <Icon name="search" size={20} color={p.muted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Verse, word, कर्म, or 2.47" placeholderTextColor={p.muted}
          accessibilityLabel="Search the Gita and your library" autoCorrect={false} returnKeyType="search"
          style={{ flex: 1, color: p.ink, fontFamily: fonts.ui, fontSize: 15 }} />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }} style={{ marginTop: -8 }}>
        {SCOPES.map(([id, label]) => <Chip key={id} label={label} active={scope === id} onPress={() => setScope(id)} />)}
      </ScrollView>

      {deferred.trim() ? (
        <View style={{ gap: 10 }}>
          <Txt variant="small" muted>{results.length === 60 ? '60+' : results.length} results</Txt>
          {results.length === 0 ? <EmptyState title="No matches" body="Try another spelling, a verse number like 2.47, or a different filter." /> : null}
          {results.map((r, i) => {
            if (r.kind === 'collection') {
              return (
                <Card key={`c-${r.collection.id}`} onPress={() => router.push(`/collection/${r.collection.id}`)}>
                  <Txt variant="caption" color={p.teal} style={{ fontFamily: fonts.uiBold }}>Collection</Txt>
                  <Txt variant="subheading">{r.collection.name}</Txt>
                  <Txt variant="caption" muted>{r.collection.verseIds.length} verses</Txt>
                </Card>
              );
            }
            const deva = r.kind === 'verse' && (r.field === 'Sanskrit' || r.field === 'हिन्दी');
            return (
              <Card key={`${r.kind}-${r.verse.id}-${i}`} onPress={() => router.push(`/verse/${r.verse.id}`)}>
                <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
                  <Txt variant="caption" color={p.goldText} style={{ fontFamily: fonts.uiBold }}>Chapter {r.verse.chapter} · Verse {r.verse.verse}</Txt>
                  <Txt variant="caption" muted>{r.kind === 'note' ? 'My note' : r.field}</Txt>
                </View>
                <Txt style={deva ? { fontFamily: fonts.hindi } : undefined}>
                  {r.snippet.before}
                  <Text style={{ backgroundColor: '#F1DFAE', color: '#2B1D14' }}>{r.snippet.hit}</Text>
                  {r.snippet.after}
                </Txt>
              </Card>
            );
          })}
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <SectionHeader title="Discover by topic" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {TOPICS.map((t) => (
              <Chip key={t} label={t} onPress={() => setQuery(t.toLowerCase())} style={{ backgroundColor: p.surfaceAlt, borderColor: p.surfaceAlt }} />
            ))}
          </View>
          <Txt variant="caption" muted>
            For now a topic runs a word search. Curated topic lists, reviewed and attributed, come in a later phase.
          </Txt>
        </View>
      )}
    </Screen>
  );
}
