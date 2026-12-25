// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React, { useState } from 'react';
import { Image, ImageSourcePropType, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/ui';
import { track } from '../lib/analytics';
import { storage } from '../lib/storage';
import { RootScreenProps } from '../navigation/types';
import { colors, spacing } from '../theme';

const PAGES = [
  { image: require('../../assets/onboarding-scan.png') as ImageSourcePropType, ratio: 600 / 620, title: 'Học từ vựng\nmọi lúc, mọi nơi', body: 'Quét vật thể xung quanh và biến chúng thành từ vựng dễ nhớ.', cta: 'Tiếp tục' },
  { image: require('../../assets/onboarding-cards.png') as ImageSourcePropType, ratio: 500 / 450, title: 'Ghi nhớ hiệu quả\nvới Flashcard', body: 'Lưu từ đã quét, ôn tập bằng flashcard và theo dõi tiến độ học của bạn.', cta: 'Bắt đầu' },
];

export default function OnboardingScreen({ navigation }: RootScreenProps<'Onboarding'>) {
  const [page, setPage] = useState(0);
  const current = PAGES[page];

  const next = async () => {
    if (page < PAGES.length - 1) return setPage(page + 1);
    await storage.setOnboarded();
    void track('onboarding_completed');
    // Mời tạo tài khoản sau giới thiệu; người dùng có thể bấm "Dùng không cần tài khoản"
    navigation.reset({ index: 0, routes: [{ name: 'Auth', params: { fromOnboarding: true } }] });
  };

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.illustration}>
        {/* Minh họa lấy từ thiết kế Figma của nhóm */}
        <Image source={current.image} style={[styles.image, { aspectRatio: current.ratio }]} resizeMode="contain" accessibilityIgnoresInvertColors />
      </View>
      <Text style={styles.title}>{current.title}</Text>
      <Text style={styles.body}>{current.body}</Text>
      <View style={styles.dots}>
        {PAGES.map((_, i) => <View key={i} style={[styles.dot, i === page && styles.dotActive]} />)}
      </View>
      <Button title={current.cta} onPress={next} style={{ marginHorizontal: spacing.lg }} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface, paddingBottom: spacing.xl },
  illustration: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  image: { width: '78%', maxWidth: 320, height: undefined },
  title: { fontSize: 28, fontWeight: '800', textAlign: 'center', color: colors.text, lineHeight: 36 },
  body: { fontSize: 16, color: colors.textMuted, textAlign: 'center', marginTop: spacing.md, marginHorizontal: spacing.xxl, lineHeight: 23 },
  dots: { flexDirection: 'row', justifyContent: 'center', marginVertical: spacing.xl },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.border, marginHorizontal: 4 },
  dotActive: { backgroundColor: colors.primary, width: 22 },
});
