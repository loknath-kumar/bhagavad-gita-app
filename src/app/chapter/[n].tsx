import { router, useLocalSearchParams } from 'expo-router';
import { FlatList, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icons';
import { usePalette } from '@/components/theme';
import { Button, IconButton, ProgressBar, Txt, styles } from '@/components/ui';
import { useAudio } from '@/lib/audio';
import { chapterVerses, getChapter } from '@/lib/content';
import { chapterBookmarkId, chapterProgress, useStore } from '@/lib/store';
import { fonts } from '@/lib/theme';

export default function ChapterScreen() {
  const { n } = useLocalSearchParams<{ n: string }>();
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const read = useStore((s) => s.read);
  const bookmarked = useStore((s) => s.bookmarks.some((b) => b.target === chapterBookmarkId(Number(n))));
  const toggleBookmark = useStore((s) => s.toggleBookmark);
  const play = useAudio((s) => s.play);
  const chapter = getChapter(Number(n));
  if (!chapter) return null;

  const vs = chapterVerses(chapter.number);
  const pr = chapterProgress(read, chapter.number);
  const firstUnread = vs.find((v) => !read[v.id]) ?? vs[0];

  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      <FlatList
        data={vs}
        keyExtractor={(v) => v.id}
        contentContainerStyle={{ paddingBottom: 32 }}
        ListHeaderComponent={
          <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, gap: 12, paddingBottom: 12 }}>
            <View style={[styles.rowCenter, { justifyContent: 'space-between', marginLeft: -12 }]}>
              <IconButton icon="back" label="Back" onPress={() => router.back()} />
              <IconButton icon="bookmark" filled={bookmarked} color={bookmarked ? p.saffron : p.ink}
                label={bookmarked ? 'Remove chapter bookmark' : 'Bookmark chapter'} onPress={() => toggleBookmark(chapterBookmarkId(chapter.number))} />
            </View>
            <Txt variant="label" color={p.goldText}>Chapter {chapter.number}</Txt>
            <Txt variant="title" accessibilityRole="header">{chapter.nameTransliterated}</Txt>
            <Txt muted style={{ fontFamily: fonts.hindi }}>{chapter.name} · {chapter.nameMeaning}</Txt>
            <Txt variant="small" muted numberOfLines={6}>{chapter.summary.en}</Txt>
            <ProgressBar value={pr.done / pr.total} color={pr.complete ? p.teal : p.gold} />
            <Txt variant="caption" muted>{pr.complete ? 'Chapter completed' : `${pr.done} of ${pr.total} verses read`}</Txt>
            <View style={[styles.rowCenter, { gap: 8 }]}>
              <Button label={pr.done ? `Continue at ${chapter.number}.${firstUnread.verse}` : 'Start reading'} onPress={() => router.push(`/verse/${firstUnread.id}`)} />
              <Button kind="secondary" icon="play" label="Play chapter" onPress={() => { play(vs[0].id); router.push('/player'); }} />
            </View>
          </View>
        }
        renderItem={({ item: v }) => (
          <Pressable onPress={() => router.push(`/verse/${v.id}`)} accessibilityRole="button" accessibilityLabel={`Verse ${v.verse}${read[v.id] ? ', read' : ''}`}
            style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingVertical: 12, borderTopWidth: 1, borderTopColor: p.line, alignItems: 'center' }}>
            <Txt variant="small" color={p.goldText} style={{ width: 40, fontFamily: fonts.uiBold }}>{chapter.number}.{v.verse}</Txt>
            <Txt variant="small" numberOfLines={2} style={{ flex: 1 }}>{v.translations.en}</Txt>
            {read[v.id] ? <Icon name="check" size={18} color={p.teal} filled /> : null}
          </Pressable>
        )}
      />
    </View>
  );
}
