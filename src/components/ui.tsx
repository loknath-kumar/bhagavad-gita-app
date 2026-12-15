import type { ReactNode } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fonts } from '@/lib/theme';
import { Icon, Vine, Wave, type IconName } from './icons';
import { usePalette } from './theme';

type Variant = 'title' | 'heading' | 'subheading' | 'body' | 'small' | 'label' | 'caption';

const variantStyle: Record<Variant, TextStyle> = {
  title: { fontFamily: fonts.display, fontSize: 30, lineHeight: 36, fontVariant: ['lining-nums'] },
  heading: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28, fontVariant: ['lining-nums'] },
  subheading: { fontFamily: fonts.display, fontSize: 19, lineHeight: 24, fontVariant: ['lining-nums'] },
  body: { fontFamily: fonts.ui, fontSize: 14, lineHeight: 21 },
  small: { fontFamily: fonts.ui, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.uiBold, fontSize: 11, lineHeight: 14, letterSpacing: 1.4, textTransform: 'uppercase' },
  caption: { fontFamily: fonts.ui, fontSize: 12, lineHeight: 16 },
};

export function Txt({
  variant = 'body',
  muted,
  color,
  style,
  ...rest
}: TextProps & { variant?: Variant; muted?: boolean; color?: string }) {
  const p = usePalette();
  return <Text {...rest} style={[variantStyle[variant], { color: color ?? (muted ? p.muted : p.ink) }, style]} />;
}

export function Screen({
  children,
  scroll = true,
  padded = true,
  contentStyle,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  const p = usePalette();
  const insets = useSafeAreaInsets();
  const inner = [{ paddingTop: insets.top + 16 }, padded && styles.padded, contentStyle];
  return (
    <View style={[styles.flex, { backgroundColor: p.bg }]}>
      {scroll ? (
        <ScrollView contentContainerStyle={[inner, { paddingBottom: 32, gap: 20 }]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, inner]}>{children}</View>
      )}
    </View>
  );
}

export function Card({ children, style, onPress, accessibilityLabel }: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  accessibilityLabel?: string;
}) {
  const p = usePalette();
  const base = [styles.card, { backgroundColor: p.surface, borderColor: p.line }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [base, pressed && { opacity: 0.8 }]}>
      {children}
    </Pressable>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const p = usePalette();
  return (
    <View style={styles.rowCenter}>
      <Txt variant="heading">{title}</Txt>
      <Wave color={p.line} />
      {action ? (
        <Pressable onPress={onAction} hitSlop={12} accessibilityRole="link">
          <Txt variant="small" color={p.goldText} style={{ fontFamily: fonts.uiBold }}>{action}</Txt>
        </Pressable>
      ) : null}
    </View>
  );
}

export function OrnamentLabel({ children, devanagari }: { children: string; devanagari?: boolean }) {
  const p = usePalette();
  return (
    <View style={[styles.rowCenter, { justifyContent: 'center', gap: 10 }]} accessibilityRole="header">
      <Vine color={p.ornament} />
      <Txt variant={devanagari ? 'small' : 'label'} style={devanagari ? { fontFamily: fonts.hindi } : { fontSize: 12 }}>
        {children}
      </Txt>
      <Vine color={p.ornament} flip />
    </View>
  );
}

export function ProgressBar({ value, color, height = 6 }: { value: number; color?: string; height?: number }) {
  const p = usePalette();
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <View style={{ height, borderRadius: height / 2, backgroundColor: p.surfaceAlt, overflow: 'hidden' }}
      accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}>
      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: color ?? p.gold }} />
    </View>
  );
}

export function Chip({ label, active, onPress, style }: { label: string; active?: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const p = usePalette();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: !!active }}
      style={[styles.chip, { borderColor: active ? p.ink : p.line, backgroundColor: active ? p.ink : 'transparent' }, style]}>
      <Txt variant="small" color={active ? p.bg : p.ink} style={{ fontFamily: fonts.uiBold }}>{label}</Txt>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, color, size = 22, filled, style, ...rest }: {
  icon: IconName; label: string; onPress?: () => void; color?: string; size?: number; filled?: boolean;
  style?: StyleProp<ViewStyle>;
} & Omit<PressableProps, 'style' | 'onPress'>) {
  const p = usePalette();
  return (
    <Pressable {...rest} onPress={onPress} accessibilityRole="button" accessibilityLabel={label} hitSlop={4}
      style={({ pressed }) => [styles.iconBtn, style, pressed && { opacity: 0.6 }]}>
      <Icon name={icon} color={color ?? p.ink} size={size} filled={filled} />
    </Pressable>
  );
}

export function Button({ label, onPress, kind = 'primary', icon }: { label: string; onPress: () => void; kind?: 'primary' | 'secondary'; icon?: IconName }) {
  const p = usePalette();
  const primary = kind === 'primary';
  return (
    <Pressable onPress={onPress} accessibilityRole="button"
      style={({ pressed }) => [styles.button, {
        backgroundColor: primary ? p.ink : 'transparent',
        borderColor: primary ? p.ink : p.line,
        opacity: pressed ? 0.8 : 1,
      }]}>
      {icon ? <Icon name={icon} size={16} color={primary ? p.bg : p.ink} /> : null}
      <Txt variant="small" color={primary ? p.bg : p.ink} style={{ fontFamily: fonts.uiBold }}>{label}</Txt>
    </Pressable>
  );
}

export function SettingRow({ label, value, onPress, toggle, onToggle, first }: {
  label: string; value?: string; onPress?: () => void; toggle?: boolean; onToggle?: (v: boolean) => void; first?: boolean;
}) {
  const p = usePalette();
  const content = (
    <View style={[styles.settingRow, { borderTopColor: first ? 'transparent' : p.line }]}>
      <Txt style={{ flex: 1 }}>{label}</Txt>
      {onToggle ? (
        <Switch value={!!toggle} onValueChange={onToggle} accessibilityLabel={label}
          trackColor={{ true: p.teal, false: p.line }} thumbColor="#FFFFFF" />
      ) : (
        <View style={styles.rowCenter}>
          {value ? <Txt variant="small" muted>{value}</Txt> : null}
          {onPress ? <Icon name="chevronRight" size={16} color={p.muted} /> : null}
        </View>
      )}
    </View>
  );
  return onPress ? <Pressable onPress={onPress} accessibilityRole="button">{content}</Pressable> : content;
}

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 40, gap: 6 }}>
      <Txt variant="subheading">{title}</Txt>
      <Txt variant="small" muted style={{ textAlign: 'center', maxWidth: 280 }}>{body}</Txt>
    </View>
  );
}

export const styles = StyleSheet.create({
  flex: { flex: 1 },
  padded: { paddingHorizontal: 20 },
  card: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 6 },
  rowCenter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  chip: { height: 34, paddingHorizontal: 12, borderRadius: 17, borderWidth: 1, justifyContent: 'center' },
  iconBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  button: { height: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  settingRow: { minHeight: 52, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1 },
});
