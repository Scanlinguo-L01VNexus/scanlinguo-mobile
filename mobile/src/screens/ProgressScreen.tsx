// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Card, Chip, ProgressBar } from '../components/ui';
import { topicLabel } from '../data/dictionary';
import { cardsInPeriod, chartBars, currentStreak, Period, rememberRate, topicBreakdown } from '../lib/stats';
import { useCards } from '../state/CardsContext';
import { colors, font, radius, spacing } from '../theme';

const PERIODS: { id: Period; label: string; chartRange: string; summary: string }[] = [
  { id: 'all', label: 'Tất cả', chartRange: '6 tháng gần nhất', summary: 'từ đã lưu từ trước đến nay' },
  { id: 'week', label: 'Tuần', chartRange: '7 ngày qua', summary: 'từ mới trong 7 ngày qua' },
  { id: 'month', label: 'Tháng', chartRange: '30 ngày qua', summary: 'từ mới trong 30 ngày qua' },
];

export default function ProgressScreen() {
  const { cards, activity } = useCards();
  const [period, setPeriod] = useState<Period>('all');
  const streak = currentStreak(activity.days);
  const inPeriod = cardsInPeriod(cards, period);
  const rate = rememberRate(activity, period);
  const bars = chartBars(cards, period);
  const max = Math.max(1, ...bars.map(d => d.count));
  const { chartRange, summary } = PERIODS.find(p => p.id === period)!;
  const topics = topicBreakdown(inPeriod);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={font.h1}>Tiến độ học tập</Text>
        <View style={styles.periods}>
          {PERIODS.map(p => <Chip key={p.id} label={p.label} active={period === p.id} onPress={() => setPeriod(p.id)} />)}
        </View>

        <View style={styles.tiles}>
          <Card style={styles.tile}>
            <Ionicons name="flame" size={22} color="#F26B1D" />
            <Text style={styles.tileValue}>{streak} ngày</Text>
            <Text style={styles.tileLabel}>Chuỗi hiện tại</Text>
          </Card>
          <Card style={styles.tile}>
            <Ionicons name="book-outline" size={22} color={colors.primary} />
            <Text style={styles.tileValue}>{inPeriod.length} từ</Text>
            <Text style={styles.tileLabel}>Đã học</Text>
          </Card>
          <Card style={styles.tile}>
            <Ionicons name="ribbon-outline" size={22} color={colors.success} />
            <Text style={styles.tileValue}>{rate == null ? '–' : `${Math.round(rate * 100)}%`}</Text>
            <Text style={styles.tileLabel}>Tỷ lệ ghi nhớ</Text>
          </Card>
        </View>

        <Card style={{ marginTop: spacing.md }}>
          <View style={styles.rowBetween}>
            <Text style={font.h3}>Số từ đã học</Text>
            <Text style={font.muted}>{chartRange}</Text>
          </View>
          <View style={styles.chart} accessibilityLabel={`Biểu đồ số từ đã học, ${chartRange}: ${bars.map(d => `${d.label} ${d.count}`).join(', ')}`}>
            {bars.map((d, i) => (
              <View key={d.key} style={styles.barCol}>
                <Text style={styles.barValue}>{d.count > 0 ? d.count : ''}</Text>
                <View style={[styles.bar, { height: 6 + (d.count / max) * 110, backgroundColor: i === bars.length - 1 ? colors.primary : colors.primarySoft }]} />
                <Text style={styles.barLabel} numberOfLines={1}>{d.label}</Text>
              </View>
            ))}
          </View>
          <Text style={[font.muted, { marginTop: spacing.sm }]}>
            {inPeriod.length} {summary} · Tiếp tục giữ nhịp học nhé!
          </Text>
        </Card>

        <Text style={[font.h3, { marginTop: spacing.xl, marginBottom: spacing.sm }]}>Danh mục nổi bật</Text>
        {topics.length === 0 ? (
          <Card><Text style={font.muted}>Chưa có dữ liệu trong khoảng thời gian này.</Text></Card>
        ) : (
          topics.map(t => (
            <Card key={t.topic} style={{ marginBottom: spacing.sm }}>
              <View style={styles.rowBetween}>
                <Text style={font.h3}>{topicLabel(t.topic)}</Text>
                <Text style={font.muted}>{t.count} từ</Text>
              </View>
              <View style={{ marginTop: spacing.sm }}><ProgressBar value={t.count / Math.max(1, inPeriod.length)} /></View>
            </Card>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: 120 },
  periods: { flexDirection: 'row', marginTop: spacing.md },
  tiles: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  tile: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, paddingHorizontal: 6 },
  tileValue: { fontSize: 18, fontWeight: '800', color: colors.text, marginTop: 6 },
  tileLabel: { fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 150, marginTop: spacing.md },
  barCol: { alignItems: 'center', flex: 1 },
  barValue: { fontSize: 11, color: colors.primary, fontWeight: '700', marginBottom: 2 },
  bar: { width: 18, borderRadius: radius.sm },
  barLabel: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
});
