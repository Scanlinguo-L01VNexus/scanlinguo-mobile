// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, SpeakerButton } from '../components/ui';
import { TOPICS } from '../data/dictionary';
import { speak } from '../lib/speech';
import { currentStreak } from '../lib/stats';
import { TabScreenProps } from '../navigation/types';
import { useCards } from '../state/CardsContext';
import { colors, font, radius, spacing } from '../theme';

export default function HomeScreen({ navigation }: TabScreenProps<'Home'>) {
  const { cards, activity } = useCards();
  const streak = currentStreak(activity.days);
  const recent = cards.slice(0, 3);
  const needReview = cards.filter(c => c.status !== 'remembered').length;

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.brand}>Scanlinguo</Text>
        <Text style={font.muted}>Khám phá thế giới, học thêm từ mới.</Text>

        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Mỗi đồ vật,{'\n'}một từ mới.</Text>
          <Text style={styles.heroBody}>Đưa máy ảnh lên và bắt đầu khám phá.</Text>
          <Button title="Quét ngay" icon="📷" onPress={() => navigation.navigate('Scan')} style={styles.heroBtn} />
        </View>

        <View style={styles.tiles}>
          <Card style={styles.tile}>
            <Text style={styles.tileValue}>{streak} ngày</Text>
            <Text style={font.muted}>Chuỗi học liên tiếp</Text>
          </Card>
          <Card style={styles.tile}>
            <Text style={styles.tileValue}>{cards.length} từ</Text>
            <Text style={font.muted}>Đã lưu vào thư viện</Text>
          </Card>
        </View>

        {needReview > 0 && (
          <Pressable onPress={() => navigation.navigate('Review', {})} style={styles.reviewBanner} accessibilityRole="button">
            <Text style={styles.reviewText}>🃏  {needReview} từ đang chờ ôn tập</Text>
            <Text style={styles.reviewLink}>Ôn ngay ›</Text>
          </Pressable>
        )}

        <Text style={[font.h3, styles.section]}>Khám phá theo chủ đề</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {TOPICS.map(t => (
            <Pressable
              key={t.id}
              accessibilityRole="button"
              onPress={() => navigation.navigate('Flashcards', { topic: t.id })}
              style={styles.topic}
            >
              <Text style={{ fontSize: 30 }}>{t.emoji}</Text>
              <Text style={styles.topicText}>{t.label}</Text>
              <Text style={font.muted}>{cards.filter(c => c.topic === t.id).length} từ</Text>
            </Pressable>
          ))}
        </ScrollView>

        <View style={styles.rowBetween}>
          <Text style={[font.h3, styles.section]}>Từ vựng gần đây</Text>
          {cards.length > 0 && (
            <Text style={styles.link} onPress={() => navigation.navigate('Flashcards')}>Xem tất cả</Text>
          )}
        </View>
        {recent.length === 0 ? (
          <Card><Text style={font.muted}>Chưa có từ nào. Hãy quét đồ vật đầu tiên của bạn!</Text></Card>
        ) : (
          recent.map(c => (
            <Pressable key={c.id} onPress={() => navigation.navigate('CardDetail', { cardId: c.id })} accessibilityRole="button">
              <Card style={styles.recent}>
                <Image source={{ uri: c.photoUri }} style={styles.thumb} />
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={font.h3}>{c.word}</Text>
                  <Text style={styles.ipa}>{c.ipa}</Text>
                  <Text style={font.muted}>{c.meaning}</Text>
                </View>
                <SpeakerButton onPress={() => speak(c.word)} size={36} />
              </Card>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 120 },
  brand: { fontSize: 26, fontWeight: '800', color: colors.primary },
  hero: { marginTop: spacing.lg, backgroundColor: colors.primarySofter, borderRadius: radius.lg, padding: spacing.lg, borderWidth: 1, borderColor: colors.primarySoft },
  heroTitle: { fontSize: 22, fontWeight: '800', color: colors.text },
  heroBody: { color: colors.textMuted, marginTop: 6 },
  heroBtn: { marginTop: spacing.md },
  tiles: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  tile: { flex: 1 },
  tileValue: { fontSize: 20, fontWeight: '800', color: colors.primary },
  reviewBanner: { marginTop: spacing.md, flexDirection: 'row', justifyContent: 'space-between', backgroundColor: colors.primary, borderRadius: radius.md, padding: spacing.md },
  reviewText: { color: '#fff', fontWeight: '700' },
  reviewLink: { color: '#fff', fontWeight: '700' },
  section: { marginTop: spacing.xl, marginBottom: spacing.sm },
  topic: { width: 116, padding: spacing.md, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, marginRight: spacing.sm, alignItems: 'center' },
  topicText: { fontWeight: '700', marginTop: 6, color: colors.text },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  link: { color: colors.primary, fontWeight: '600', marginBottom: spacing.sm },
  recent: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  thumb: { width: 56, height: 56, borderRadius: radius.sm, backgroundColor: colors.primarySoft },
  ipa: { color: colors.primary, fontSize: 13 },
});
