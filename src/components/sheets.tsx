import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { shortRef } from '@/lib/content';
import { useStore } from '@/lib/store';
import { fonts } from '@/lib/theme';
import { Icon } from './icons';
import { usePalette } from './theme';
import { Button, IconButton, Txt, styles } from './ui';

export function Sheet({ visible, title, onClose, children }: { visible: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Pressable style={{ ...StyleFill, backgroundColor: 'rgba(0,0,0,0.35)' }} onPress={onClose} accessibilityLabel="Close" />
        <View style={{ backgroundColor: p.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 16, maxHeight: '85%', gap: 12 }}>
          <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
            <Txt variant="heading" accessibilityRole="header">{title}</Txt>
            <IconButton icon="close" label="Close" onPress={onClose} />
          </View>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const StyleFill = { position: 'absolute' as const, top: 0, left: 0, right: 0, bottom: 0 };

export function CollectionsSheet({ visible, verseId, onClose }: { visible: boolean; verseId: string; onClose: () => void }) {
  const p = usePalette();
  const collections = useStore((s) => s.collections);
  const toggle = useStore((s) => s.toggleInCollection);
  const create = useStore((s) => s.createCollection);
  const [name, setName] = useState('');

  const add = () => {
    if (!name.trim()) return;
    const id = create(name);
    toggle(id, verseId);
    setName('');
  };

  return (
    <Sheet visible={visible} title={`Save ${shortRef(verseId)} to…`} onClose={onClose}>
      <ScrollView style={{ flexGrow: 0 }} contentContainerStyle={{ gap: 2 }}>
        {collections.map((c) => {
          const on = c.verseIds.includes(verseId);
          return (
            <Pressable key={c.id} onPress={() => toggle(c.id, verseId)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              style={[styles.rowCenter, { minHeight: 52, gap: 12, borderBottomWidth: 1, borderBottomColor: p.line }]}>
              <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: on ? p.teal : p.muted, backgroundColor: on ? p.teal : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on ? <Txt color="#FFFFFF" style={{ fontFamily: fonts.uiBold, fontSize: 14, lineHeight: 16 }}>✓</Txt> : null}
              </View>
              <Txt style={{ flex: 1 }}>{c.name}</Txt>
              <Txt variant="caption" muted>{c.verseIds.length}</Txt>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={[styles.rowCenter, { gap: 8 }]}>
        <TextInput value={name} onChangeText={setName} onSubmitEditing={add} placeholder="New collection name" placeholderTextColor={p.muted}
          accessibilityLabel="New collection name"
          style={{ flex: 1, height: 44, borderRadius: 12, borderWidth: 1, borderColor: p.line, backgroundColor: p.surface, paddingHorizontal: 12, color: p.ink, fontFamily: fonts.ui }} />
        <Button label="Create" icon="plus" onPress={add} />
      </View>
    </Sheet>
  );
}

export function NoteSheet({ visible, verseId, onClose }: { visible: boolean; verseId: string; onClose: () => void }) {
  const p = usePalette();
  const note = useStore((s) => s.notes[verseId]);
  const save = useStore((s) => s.saveNote);
  const remove = useStore((s) => s.deleteNote);
  // Mounted fresh each time it opens (see verse screen), so this picks up the saved note.
  const [text, setText] = useState(note?.text ?? '');

  return (
    <Sheet visible={visible} title={`My reflection on ${shortRef(verseId)}`} onClose={onClose}>
      <TextInput value={text} onChangeText={setText} multiline autoFocus placeholder="What does this verse mean to you?"
        placeholderTextColor={p.muted} accessibilityLabel="Reflection"
        style={{ minHeight: 140, maxHeight: 280, borderRadius: 14, borderWidth: 1, borderColor: p.line, backgroundColor: p.surface, padding: 12, color: p.ink, fontFamily: fonts.ui, fontSize: 15, lineHeight: 22, textAlignVertical: 'top' }} />
      {note ? (
        <Txt variant="caption" muted>
          Written {new Date(note.createdAt).toLocaleDateString()} · Edited {new Date(note.updatedAt).toLocaleDateString()}
        </Txt>
      ) : (
        <Txt variant="caption" muted>Private to you. Stored on this phone.</Txt>
      )}
      <View style={[styles.rowCenter, { justifyContent: 'space-between' }]}>
        {note ? (
          <Pressable onPress={() => { remove(verseId); onClose(); }} accessibilityRole="button" style={[styles.rowCenter, { height: 44 }]}>
            <Icon name="trash" size={18} color={p.heart} />
            <Txt variant="small" color={p.heart}>Delete</Txt>
          </Pressable>
        ) : <View />}
        <Button label="Save" onPress={() => { save(verseId, text); onClose(); }} />
      </View>
    </Sheet>
  );
}
