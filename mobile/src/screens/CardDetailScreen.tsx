// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, CardPhoto, EmptyState, SpeakerButton, StatusBadge } from '../components/ui';
import { topicLabel } from '../data/dictionary';
import { confirmDialog } from '../lib/dialog';
import { speak } from '../lib/speech';
import { RootScreenProps } from '../navigation/types';
import { useAuth } from '../state/AuthContext';
import { useCards } from '../state/CardsContext';
import { colors, font, radius, spacing } from '../theme';

export default function CardDetailScreen({ navigation, route }: RootScreenProps<'CardDetail'>) {
  const { cards, removeCard } = useCards();
  const { user } = useAuth();
  const card = cards.find(c => c.id === route.params.cardId);

  if (!card) {
    return (
      <SafeAreaView style={styles.root}>
        <EmptyState emoji="🗑️" title="Thẻ không còn tồn tại" message="Thẻ này đã bị xóa." action={<Button title="Quay lại" onPress={() => navigation.goBack()} />} />
      </SafeAreaView>
    );
  }

  const confirmDelete = async () => {
    const where = user ? 'khỏi máy và khỏi tài khoản' : 'khỏi máy';
    if (!(await confirmDialog('Xóa flashcard?', `Thẻ “${card.word}” và ảnh của nó sẽ bị xóa ${where}. Không thể hoàn tác.`, 'Xóa'))) return;
    await removeCard(card.id);
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} accessibilityLabel="Quay lại">
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </Pressable>
        <Text style={font.h3}>Chi tiết từ</Text>
        <Pressable onPress={confirmDelete} hitSlop={10} accessibilityLabel="Xóa flashcard">
          <Ionicons name="trash-outline" size={22} color={colors.danger} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={{ padding: spacing.lg }}>
        <CardPhoto card={card} style={styles.photo} />
        <View style={styles.row}>
          <View style={{ flex: 1 }}>
            <Text style={styles.word}>{card.word}</Text>
            {!!card.ipa && <Text style={{ color: colors.primary }}>{card.ipa} · Danh từ</Text>}
          </View>
          <SpeakerButton onPress={() => speak(card.word)} />
        </View>
        <Card style={styles.block}>
          <Text style={font.label}>NGHĨA TIẾNG VIỆT</Text>
          <Text style={styles.meaning}>{card.meaning}</Text>
        </Card>
        {!!card.example && (
          <Card style={styles.block}>
            <Text style={font.label}>VÍ DỤ</Text>
            <Text style={{ marginTop: 4, color: colors.text }}>{card.example}</Text>
            <Text style={font.muted}>{card.exampleVi}</Text>
          </Card>
        )}
        <Card style={styles.block}>
          <View style={styles.meta}><Text style={font.muted}>Chủ đề</Text><Text style={font.body}>{topicLabel(card.topic)}</Text></View>
          <View style={styles.meta}><Text style={font.muted}>Trạng thái</Text><StatusBadge status={card.status} /></View>
          <View style={styles.meta}><Text style={font.muted}>Số lần ôn</Text><Text style={font.body}>{card.reviewCount} (nhớ {card.rememberedCount})</Text></View>
          <View style={styles.meta}><Text style={font.muted}>Ngày lưu</Text><Text style={font.body}>{new Date(card.createdAt).toLocaleDateString('vi-VN')}</Text></View>
        </Card>
        <Button title="Ôn thẻ này" variant="secondary" onPress={() => navigation.navigate('Review', { cardIds: [card.id] })} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.lg, backgroundColor: colors.primarySoft },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg },
  word: { fontSize: 28, fontWeight: '800', color: colors.text },
  block: { marginTop: spacing.md },
  meaning: { fontSize: 18, fontWeight: '700', marginTop: 4, color: colors.text },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 6 },
});
