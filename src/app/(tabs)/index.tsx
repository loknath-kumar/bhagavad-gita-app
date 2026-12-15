import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';

import { Icon } from '@/components/icons';
import { usePalette } from '@/components/theme';
import { Card, IconButton, ProgressBar, Screen, SectionHeader, Txt, styles } from '@/components/ui';
import { useAudio } from '@/lib/audio';
import { chapters, dailyVerse, getChapter, getVerse, lines, shortRef, TOTAL_VERSES } from '@/lib/content';
import { chapterProgress, continueTarget, useStore } from '@/lib/store';
import { fonts } from '@/lib/theme';

function greeting(d = new Date()) {
  const h = d.getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Home() {
  const p = usePalette();
  const read = useStore((s) => s.read);
  const lastRead = useStore((s) => s.lastRead);
  const favorites = useStore((s) => s.favorites);
  const bookmarks = useStore((s) => s.bookmarks);
  const play = useAudio((s) => s.play);

  const daily = dailyVerse();
  const target = getVerse(continueTarget({ lastRead, read }))!;
  const targetChapter = getChapter(target.chapter)!;
  const targetProgress = chapterProgress(read, target.chapter);
  const totalRead = Object.keys(read).length;

  const started = chapters
    .map((c) => ({ c, ...chapterProgress(read, c.number) }))
    .filter((x) => x.done > 0)
    .slice(0, 3);

  const saved = [
    ...Object.entries(favorites).map(([id, at]) => ({ id, at })),
    ...bookmarks.filter((b) => b.target.startsWith('BG')).map((b) => ({ id: b.target, at: b.createdAt })),
  ]
    .sort((a, b) => b.at.localeCompare(a.at))
    .filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i)
    .slice(0, 3);

  return (
    <Screen>
      <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
        <View>
          <Txt variant="small" muted>{greeting()}</Txt>
          <Txt variant="title" accessibilityRole="header">My Gita</Txt>
        </View>
        <IconButton icon="search" label="Search" onPress={() => router.navigate('/explore')}
          style={{ borderRadius: 22, backgroundColor: p.surface, borderWidth: 1, borderColor: p.line }} size={20} />
      </View>

      {/* Verse of the day */}
      <View style={{ backgroundColor: p.hero, borderRadius: 20, padding: 20, gap: 12 }}>
        <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
          <Txt variant="label" color={p.heroAccent}>Verse of the day</Txt>
          <Txt variant="caption" color={p.heroMuted}>Chapter {daily.chapter} · Verse {daily.verse}</Txt>
        </View>
        <Txt color={p.heroInk} style={{ fontFamily: fonts.sanskrit, fontSize: 19, lineHeight: 32 }}>
          {lines(daily.sanskrit).join('\n')}
        </Txt>
        <Txt variant="small" color={p.heroMuted} numberOfLines={4}>{daily.translations.en}</Txt>
        <View style={[styles.rowCenter, { gap: 8, marginTop: 4 }]}>
          <Pressable onPress={() => { play(daily.id); router.push('/player'); }} accessibilityRole="button"
            style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: p.heroAccent, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Icon name="play" size={14} color="#2B1D14" />
            <Txt variant="small" color="#2B1D14" style={{ fontFamily: fonts.uiBold }}>Listen</Txt>
          </Pressable>
          <Pressable onPress={() => router.push(`/verse/${daily.id}`)} accessibilityRole="button"
            style={{ height: 40, paddingHorizontal: 16, borderRadius: 20, borderWidth: 1, borderColor: '#8C7457', justifyContent: 'center' }}>
            <Txt variant="small" color={p.heroInk}>Read verse</Txt>
          </Pressable>
        </View>
      </View>

      {/* Continue reading */}
      <Card onPress={() => router.push(`/verse/${target.id}`)} accessibilityLabel={`Continue reading chapter ${target.chapter}, verse ${target.verse}`} style={{ gap: 12, padding: 18, borderRadius: 20 }}>
        <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
          <Txt variant="label" color={p.teal}>{lastRead ? 'Continue reading' : 'Start reading'}</Txt>
          {lastRead ? <Txt variant="caption" muted>{new Date(lastRead.at).toLocaleDateString()}</Txt> : null}
        </View>
        <View style={[styles.rowCenter, { gap: 14 }]}>
          <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: p.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
            <Txt variant="heading" color={p.goldText} style={{ fontSize: 26 }}>{target.chapter}</Txt>
          </View>
          <View style={{ flex: 1 }}>
            <Txt variant="subheading" style={{ fontSize: 21 }}>{targetChapter.nameTransliterated}</Txt>
            <Txt variant="small" muted>Resume at Verse {target.verse} · {targetProgress.done} of {targetProgress.total} read</Txt>
          </View>
          <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: p.ink, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="chevronRight" size={18} color={p.bg} />
          </View>
        </View>
        <ProgressBar value={targetProgress.done / targetProgress.total} />
      </Card>

      {/* Progress */}
      <View style={{ gap: 10 }}>
        <SectionHeader title="Your reading journey" />
        <Txt variant="small" muted>{totalRead} of {TOTAL_VERSES} verses read</Txt>
        {started.length === 0 ? (
          <Txt variant="small" muted>Verses you read are counted automatically.</Txt>
        ) : (
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {started.map(({ c, done, total, complete }) => (
              <Card key={c.number} style={{ flex: 1, padding: 12, gap: 4, borderRadius: 14 }} onPress={() => router.push(`/chapter/${c.number}`)}>
                <Txt variant="caption" muted>Chapter {c.number}</Txt>
                <Txt variant="small" color={complete ? p.teal : p.ink} style={{ fontFamily: fonts.uiBold }}>
                  {complete ? 'Completed' : `${done} of ${total}`}
                </Txt>
              </Card>
            ))}
          </View>
        )}
      </View>

      {/* Chapters */}
      <View style={{ gap: 10 }}>
        <SectionHeader title="All 18 chapters" action="See all" onAction={() => router.navigate('/read')} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
          {chapters.map((c) => (
            <Card key={c.number} onPress={() => router.push(`/chapter/${c.number}`)} style={{ width: 124, padding: 12 }}>
              <Txt variant="heading" color={p.goldText} style={{ fontSize: 28, lineHeight: 30 }}>{c.number}</Txt>
              <Txt variant="small" style={{ fontFamily: fonts.uiBold }} numberOfLines={2}>{c.nameTransliterated}</Txt>
              <Txt variant="caption" muted>{c.verseCount} verses</Txt>
            </Card>
          ))}
        </ScrollView>
      </View>

      {/* Recently saved */}
      {saved.length > 0 ? (
        <View style={{ gap: 10 }}>
          <SectionHeader title="Recently saved" action="My Library" onAction={() => router.navigate('/library')} />
          {saved.map(({ id }) => {
            const v = getVerse(id);
            if (!v) return null;
            return (
              <Card key={id} onPress={() => router.push(`/verse/${id}`)}>
                <Txt variant="caption" color={p.goldText} style={{ fontFamily: fonts.uiBold }}>{shortRef(id)}</Txt>
                <Txt numberOfLines={2}>{v.translations.en}</Txt>
              </Card>
            );
          })}
        </View>
      ) : null}
    </Screen>
  );
}
