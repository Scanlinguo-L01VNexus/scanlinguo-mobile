// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, CardPhoto, EmptyState, ProgressBar, SpeakerButton } from '../components/ui';
import { track } from '../lib/analytics';
import { buildQueue } from '../lib/review';
import { speak } from '../lib/speech';
import { RootScreenProps } from '../navigation/types';
import { useCards } from '../state/CardsContext';
import { colors, font, radius, spacing } from '../theme';

export default function ReviewScreen({ navigation, route }: RootScreenProps<'Review'>) {
  const { cards, answer } = useCards();
  // Chốt hàng đợi khi mở màn hình để thứ tự không đổi trong lúc ôn
  const [queue] = useState(() => {
    const ids = route.params?.cardIds;
    const source = ids ? cards.filter(c => ids.includes(c.id)) : cards;
    return buildQueue(source, ids ? 50 : 20).map(c => c.id);
  });
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const results = useRef<{ remembered: number; forgottenIds: string[] }>({ remembered: 0, forgottenIds: [] });
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (queue.length) void track('review_started', { size: queue.length });
  }, [queue.length]);

  const card = cards.find(c => c.id === queue[index]);

  if (!queue.length) {
    return (
      <SafeAreaView style={styles.root}>
        <EmptyState
          emoji="🃏"
          title="Chưa có thẻ để ôn"
          message="Hãy quét và lưu ít nhất một đồ vật trước khi ôn tập."
          action={<Button title="Quét ngay" onPress={() => navigation.replace('Scan')} style={{ alignSelf: 'stretch' }} />}
        />
      </SafeAreaView>
    );
  }

  const flip = () => {
    Animated.sequence([
      Animated.timing(scale, { toValue: 0, duration: 140, useNativeDriver: true }),
      Animated.timing(scale, { toValue: 1, duration: 160, useNativeDriver: true }),
    ]).start();
    setTimeout(() => setFlipped(true), 140);
    void Haptics.selectionAsync();
    void track('card_flipped');
  };

  const respond = async (remembered: boolean) => {
    if (!card) return;
    await answer(card.id, remembered);
    if (remembered) results.current.remembered += 1;
    else results.current.forgottenIds.push(card.id);
    void Haptics.notificationAsync(remembered ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning);
    if (index + 1 >= queue.length) {
      void track('review_completed', { total: queue.length, remembered: results.current.remembered });
      navigation.replace('ReviewComplete', { total: queue.length, ...results.current });
      return;
    }
    setFlipped(false);
    setIndex(index + 1);
  };

  const skipMissing = () => {
    // Thẻ bị xóa trong lúc ôn: bỏ qua
    if (index + 1 >= queue.length) navigation.goBack();
    else setIndex(index + 1);
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} accessibilityLabel="Đóng">
          <Ionicons name="close" size={26} color={colors.text} />
        </Pressable>
        <Text style={font.h3}>Ôn tập Flashcard</Text>
        <View style={{ width: 26 }} />
      </View>
      <View style={styles.progressRow}>
        <Text style={font.muted}>{route.params?.title ?? 'Tất cả từ vựng'}</Text>
        <Text style={[font.muted, { color: colors.primary, fontWeight: '700' }]}>{index + 1} / {queue.length}</Text>
      </View>
      <View style={{ paddingHorizontal: spacing.lg }}><ProgressBar value={(index + 1) / queue.length} /></View>

      {!card ? (
        <EmptyState emoji="🗑️" title="Thẻ đã bị xóa" message="Bỏ qua thẻ này để tiếp tục." action={<Button title="Tiếp tục" onPress={skipMissing} />} />
      ) : (
        <>
          <Animated.View style={[styles.card, { transform: [{ scaleX: scale }] }]}>
            {!flipped ? (
              <>
                <CardPhoto
                  card={card}
                  style={styles.bigPhoto}
                  accessibilityLabel="Ảnh vật thể cần gọi tên"
                  cue={card.photoUri ? undefined : card.meaning}
                />
                <Text style={[font.h2, styles.center, { marginTop: spacing.lg }]}>Bạn nhớ từ này không?</Text>
                <Text style={[font.muted, styles.center, { marginTop: 6 }]}>Thử nói tên vật thể bằng tiếng Anh trước khi xem đáp án.</Text>
              </>
            ) : (
              <View style={{ alignItems: 'center' }}>
                <CardPhoto card={card} style={styles.smallPhoto} />
                <Text style={styles.word}>{card.word}</Text>
                {!!card.ipa && <Text style={{ color: colors.primary }}>{card.ipa} · Danh từ</Text>}
                <View style={{ marginVertical: spacing.sm }}><SpeakerButton onPress={() => speak(card.word)} /></View>
                <Text style={styles.meaning}>{card.meaning}</Text>
                {!!card.example && <Text style={[styles.center, { marginTop: spacing.md, color: colors.text }]}>{card.example}</Text>}
                {!!card.exampleVi && <Text style={[font.muted, styles.center]}>{card.exampleVi}</Text>}
              </View>
            )}
          </Animated.View>
          <View style={styles.footer}>
            {!flipped ? (
              <>
                <Text style={[font.muted, styles.center, { marginBottom: spacing.sm }]}>Nhìn hình · Nhớ từ · Lật thẻ</Text>
                <Button title="Lật thẻ để xem đáp án" onPress={flip} />
              </>
            ) : (
              <>
                <Text style={[font.muted, styles.center, { marginBottom: spacing.sm }]}>Bạn ghi nhớ từ này thế nào?</Text>
                <View style={{ flexDirection: 'row', gap: spacing.md }}>
                  <Button title="Chưa nhớ" variant="dangerSoft" onPress={() => respond(false)} style={{ flex: 1 }} />
                  <Button title="Đã nhớ" onPress={() => respond(true)} style={{ flex: 1 }} />
                </View>
                <Text style={[font.muted, styles.center, { marginTop: spacing.sm, fontSize: 12 }]}>Từ chưa nhớ sẽ được ưu tiên ôn lại.</Text>
              </>
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: spacing.lg, marginBottom: 6 },
  card: { flex: 1, margin: spacing.lg, backgroundColor: colors.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, padding: spacing.lg, justifyContent: 'center' },
  bigPhoto: { width: '100%', aspectRatio: 1, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  smallPhoto: { width: 110, height: 110, borderRadius: radius.md, backgroundColor: colors.primarySoft, marginBottom: spacing.md },
  word: { fontSize: 32, fontWeight: '800', color: colors.text },
  meaning: { fontSize: 20, fontWeight: '700', color: colors.text, textAlign: 'center' },
  center: { textAlign: 'center' },
  footer: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md },
});
