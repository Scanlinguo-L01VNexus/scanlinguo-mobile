// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React, { useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card, CardPhoto, Chip, EmptyState, StatusBadge } from '../components/ui';
import { TOPICS } from '../data/dictionary';
import { normalize } from '../lib/matching';
import { TabScreenProps } from '../navigation/types';
import { useCards } from '../state/CardsContext';
import { colors, font, radius, spacing } from '../theme';

type Filter = 'all' | 'forgotten' | string;

export default function FlashcardsScreen({ navigation, route }: TabScreenProps<'Flashcards'>) {
  const { cards, ready } = useCards();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>(route.params?.topic ?? 'all');

  useEffect(() => {
    if (route.params?.topic) setFilter(route.params.topic);
  }, [route.params?.topic]);

  const visible = useMemo(() => {
    const q = normalize(query);
    return cards.filter(c =>
      (filter === 'all' || (filter === 'forgotten' ? c.status === 'forgotten' : c.topic === filter)) &&
      (!q || normalize(c.word).includes(q) || normalize(c.meaning).includes(q)),
    );
  }, [cards, query, filter]);

  const usedTopics = TOPICS.filter(t => cards.some(c => c.topic === t.id) || t.id === filter);

  return (
    <SafeAreaView style={styles.root} edges={['top']}>
      <View style={styles.header}>
        <Text style={font.h1}>Flashcard</Text>
        <Text style={font.muted}>{cards.length} từ trong thư viện</Text>
      </View>
      {cards.length > 0 && (
        <>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Tìm từ vựng…"
            style={styles.search}
            accessibilityLabel="Tìm từ vựng"
          />
          <View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Chip label="Tất cả" active={filter === 'all'} onPress={() => setFilter('all')} />
              <Chip label="Cần ôn" active={filter === 'forgotten'} onPress={() => setFilter('forgotten')} />
              {usedTopics.map(t => <Chip key={t.id} label={t.label} active={filter === t.id} onPress={() => setFilter(t.id)} />)}
            </ScrollView>
          </View>
        </>
      )}
      <FlatList
        data={visible}
        keyExtractor={c => c.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !ready ? null : cards.length === 0 ? (
            <EmptyState
              emoji="🃏"
              title="Thư viện còn trống"
              message="Quét một đồ vật quanh bạn để tạo flashcard đầu tiên."
              action={<Button title="Quét ngay" onPress={() => navigation.navigate('Scan')} style={{ alignSelf: 'stretch' }} />}
            />
          ) : (
            <EmptyState emoji="🔍" title="Không có kết quả" message="Thử từ khóa hoặc bộ lọc khác." />
          )
        }
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate('CardDetail', { cardId: item.id })} accessibilityRole="button">
            <Card style={styles.row}>
              <CardPhoto card={item} style={styles.thumb} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={font.h3}>{item.word}</Text>
                <Text style={font.muted} numberOfLines={1}>{item.meaning}</Text>
              </View>
              <StatusBadge status={item.status} />
            </Card>
          </Pressable>
        )}
      />
      {visible.length > 0 && (
        <View style={styles.footer}>
          <Button
            title={`Ôn tập ${visible.length === cards.length ? 'tất cả' : `${visible.length} thẻ này`}`}
            onPress={() => navigation.navigate('Review', { cardIds: visible.map(c => c.id) })}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.lg, paddingTop: spacing.md, paddingBottom: spacing.sm },
  search: { marginHorizontal: spacing.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 11, fontSize: 15 },
  chips: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  list: { paddingHorizontal: spacing.lg, paddingBottom: spacing.sm, flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, padding: 12 },
  thumb: { width: 52, height: 52, borderRadius: radius.sm, backgroundColor: colors.primarySoft },
  // Nằm dưới danh sách (không đè lên thẻ); paddingBottom chừa chỗ cho nút Quét nhô lên khỏi thanh tab
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, paddingBottom: 28 },
});
