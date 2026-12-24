// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card } from '../components/ui';
import { RootScreenProps } from '../navigation/types';
import { useCards } from '../state/CardsContext';
import { colors, font, radius, spacing } from '../theme';

export default function SavedScreen({ navigation, route }: RootScreenProps<'Saved'>) {
  const { cards } = useCards();
  const card = cards.find(c => c.id === route.params.cardId);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.body}>
        <View style={styles.check}><Ionicons name="checkmark" size={44} color={colors.primary} /></View>
        <Text style={[font.h1, { textAlign: 'center' }]}>Đã lưu từ mới!</Text>
        <Text style={[font.muted, styles.sub]}>Một đồ vật quen thuộc, một từ mới dễ nhớ.{'\n'}Ôn tập ngay để ghi nhớ lâu hơn nhé.</Text>
        {card && (
          <Card style={styles.card}>
            <Image source={{ uri: card.photoUri }} style={styles.thumb} />
            <View style={{ marginLeft: spacing.md, flex: 1 }}>
              <Text style={font.h2}>{card.word}</Text>
              {!!card.ipa && <Text style={{ color: colors.primary }}>{card.ipa}</Text>}
              <Text style={font.muted}>{card.meaning}</Text>
            </View>
          </Card>
        )}
        <Card style={styles.deck}>
          <Text style={font.label}>ĐÃ LƯU VÀO</Text>
          <Text style={[font.h3, { marginTop: 2 }]}>Tất cả từ vựng · {cards.length} từ</Text>
        </Card>
      </View>
      <View style={styles.footer}>
        <Button title="Ôn tập ngay" onPress={() => navigation.replace('Review', {})} />
        <Button title="Tiếp tục quét" variant="ghost" onPress={() => navigation.replace('Scan')} />
        <Button title="Xem thư viện Flashcard" variant="ghost" onPress={() => navigation.navigate('Tabs', { screen: 'Flashcards' })} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  check: { alignSelf: 'center', width: 96, height: 96, borderRadius: 48, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  sub: { textAlign: 'center', marginTop: spacing.sm, lineHeight: 20 },
  card: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.xl },
  thumb: { width: 72, height: 72, borderRadius: radius.md, backgroundColor: colors.primarySoft },
  deck: { marginTop: spacing.md, backgroundColor: colors.primarySofter },
  footer: { padding: spacing.lg, gap: 2 },
});
