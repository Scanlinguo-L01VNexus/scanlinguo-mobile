// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Card } from '../components/ui';
import { RootScreenProps } from '../navigation/types';
import { colors, font, spacing } from '../theme';

export default function ReviewCompleteScreen({ navigation, route }: RootScreenProps<'ReviewComplete'>) {
  const { total, remembered, forgottenIds } = route.params;
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.body}>
        <View style={styles.check}><Ionicons name="checkmark" size={44} color={colors.primary} /></View>
        <Text style={[font.h1, styles.center]}>Thêm một bước tiến!</Text>
        <Text style={[font.muted, styles.center, { marginTop: spacing.sm }]}>
          Bạn đã ôn tập {total} từ vựng.{'\n'}Duy trì mỗi ngày để ghi nhớ lâu hơn.
        </Text>
        <Card style={styles.stats}>
          <View style={styles.stat}>
            <Text style={[styles.value, { color: colors.primary }]}>{remembered}</Text>
            <Text style={font.muted}>Đã nhớ</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.stat}>
            <Text style={styles.value}>{forgottenIds.length}</Text>
            <Text style={font.muted}>Cần ôn lại</Text>
          </View>
        </Card>
        {forgottenIds.length > 0 && (
          <Card style={{ marginTop: spacing.md, backgroundColor: colors.primarySofter }}>
            <Text style={font.h3}>Ôn lại một chút, nhớ lâu hơn</Text>
            <Text style={font.muted}>Bắt đầu với {forgottenIds.length} từ bạn chưa nhớ nhé.</Text>
          </Card>
        )}
      </View>
      <View style={styles.footer}>
        {forgottenIds.length > 0 && (
          <Button
            title={`Ôn lại ${forgottenIds.length} từ chưa nhớ`}
            onPress={() => navigation.replace('Review', { cardIds: forgottenIds, title: 'Từ chưa nhớ' })}
          />
        )}
        <Button title="Về thư viện Flashcard" variant="ghost" onPress={() => navigation.navigate('Tabs', { screen: 'Flashcards' })} />
        <Button title="Tiếp tục khám phá từ mới" variant="ghost" onPress={() => navigation.replace('Scan')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, justifyContent: 'center', padding: spacing.lg },
  center: { textAlign: 'center' },
  check: { alignSelf: 'center', width: 96, height: 96, borderRadius: 48, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.lg },
  stats: { flexDirection: 'row', marginTop: spacing.xl },
  stat: { flex: 1, alignItems: 'center' },
  value: { fontSize: 32, fontWeight: '800', color: colors.text },
  divider: { width: 1, backgroundColor: colors.border },
  footer: { padding: spacing.lg, gap: 2 },
});
