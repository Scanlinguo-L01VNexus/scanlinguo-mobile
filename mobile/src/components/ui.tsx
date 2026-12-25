// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React from 'react';
import {
  ActivityIndicator, Image, ImageStyle, Pressable, PressableProps, StyleProp, StyleSheet, Text, TextStyle, View, ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { illustrationFor } from '../data/dictionary';
import { colors, font, radius, spacing } from '../theme';

type ButtonProps = Omit<PressableProps, 'style'> & {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'dangerSoft';
  loading?: boolean;
  icon?: string;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, variant = 'primary', loading, icon, style, disabled, ...rest }: ButtonProps) {
  const v = buttonVariants[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled || !!loading }}
      disabled={disabled || loading}
      style={({ pressed }) => [styles.button, v.box, (disabled || loading) && styles.disabled, pressed && styles.pressed, style]}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color={v.text.color} />
      ) : (
        <Text style={[styles.buttonText, v.text]}>{icon ? `${icon}  ${title}` : title}</Text>
      )}
    </Pressable>
  );
}

const buttonVariants: Record<NonNullable<ButtonProps['variant']>, { box: ViewStyle; text: TextStyle }> = {
  primary: { box: { backgroundColor: colors.primary }, text: { color: '#fff' } },
  secondary: { box: { backgroundColor: colors.primarySoft }, text: { color: colors.primary } },
  ghost: { box: { backgroundColor: 'transparent' }, text: { color: colors.primary } },
  danger: { box: { backgroundColor: colors.danger }, text: { color: '#fff' } },
  dangerSoft: { box: { backgroundColor: colors.dangerSoft }, text: { color: colors.danger } },
};

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ emoji, title, message, action }: { emoji: string; title: string; message: string; action?: React.ReactNode }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}><Text style={{ fontSize: 34 }}>{emoji}</Text></View>
      <Text style={[font.h3, { textAlign: 'center' }]}>{title}</Text>
      <Text style={[font.muted, { textAlign: 'center', marginTop: 6, marginBottom: spacing.lg }]}>{message}</Text>
      {action}
    </View>
  );
}

export function ProgressBar({ value, color = colors.primary }: { value: number; color?: string }) {
  return (
    <View style={styles.track}>
      <View style={[styles.fill, { width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: color }]} />
    </View>
  );
}

export function StatusBadge({ status }: { status: 'new' | 'remembered' | 'forgotten' }) {
  const map = {
    new: { label: 'Mới', bg: colors.primarySoft, fg: colors.primary },
    remembered: { label: 'Đã nhớ', bg: colors.successSoft, fg: colors.success },
    forgotten: { label: 'Cần ôn', bg: colors.dangerSoft, fg: colors.danger },
  }[status];
  return (
    <View style={[styles.badge, { backgroundColor: map.bg }]}>
      <Text style={{ color: map.fg, fontSize: 11, fontWeight: '700' }}>{map.label}</Text>
    </View>
  );
}

/**
 * Ảnh của thẻ. Khi chưa có ảnh trên máy (thẻ tạo trên máy khác, ảnh đang tải về, ảnh lỗi): hiện hình minh họa
 * của từ, kèm `cue` (ví dụ nghĩa tiếng Việt) nếu có, để vẫn ôn tập được.
 */
export function CardPhoto({ card, style, cue, accessibilityLabel }: {
  card: { photoUri: string; word: string; topic: string; dictionaryId?: string | null };
  style: StyleProp<ImageStyle>; cue?: string; accessibilityLabel?: string;
}) {
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => setFailed(false), [card.photoUri]);
  if (card.photoUri && !failed) {
    return <Image source={{ uri: card.photoUri }} style={style} accessibilityLabel={accessibilityLabel} onError={() => setFailed(true)} />;
  }
  const width = StyleSheet.flatten(style)?.width;
  const size = typeof width === 'number' ? width * 0.45 : 56;
  return (
    <View style={[style as StyleProp<ViewStyle>, styles.noPhoto]} accessibilityLabel={cue ?? 'Thẻ chưa có ảnh trên máy này'}>
      <Text style={{ fontSize: size }}>{illustrationFor(card)}</Text>
      {!!cue && <Text style={styles.cue}>{cue}</Text>}
    </View>
  );
}

export function SpeakerButton({ onPress, size = 40 }: { onPress: () => void; size?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Nghe phát âm"
      hitSlop={8}
      onPress={onPress}
      style={({ pressed }) => [styles.speaker, { width: size, height: size, borderRadius: size / 2 }, pressed && styles.pressed]}
    >
      <Ionicons name="volume-high" size={size * 0.5} color={colors.primary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: spacing.lg },
  buttonText: { fontSize: 16, fontWeight: '700' },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
  card: { backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.md },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, marginRight: 8 },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: colors.text },
  chipTextActive: { color: '#fff' },
  empty: { alignItems: 'center', paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
  emptyIcon: { width: 76, height: 76, borderRadius: 38, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.primarySoft, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill, alignSelf: 'flex-start' },
  noPhoto: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  cue: { fontSize: 22, fontWeight: '700', color: colors.primary, textAlign: 'center', marginTop: spacing.md, paddingHorizontal: spacing.md },
  speaker: { backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
});
