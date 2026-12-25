// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import React, { useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { DictionaryEntry, topicLabel } from '../data/dictionary';
import { searchDictionary } from '../lib/matching';
import { colors, font, radius, spacing } from '../theme';

/** Cho phép người dùng tự chọn đúng từ khi nhận diện sai (hoặc khi bản build không có ML Kit). */
export default function WordPicker({ visible, onClose, onPick }: {
  visible: boolean; onClose: () => void; onPick: (entry: DictionaryEntry) => void;
}) {
  const [query, setQuery] = useState('');
  const items = useMemo(() => searchDictionary(query), [query]);
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.header}>
          <Text style={font.h2}>Chọn từ phù hợp</Text>
          <Text style={styles.close} onPress={onClose}>Đóng</Text>
        </View>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Tìm theo tiếng Anh hoặc tiếng Việt…"
          style={styles.search}
          autoCorrect={false}
          accessibilityLabel="Tìm từ"
        />
        <FlatList
          data={items}
          keyExtractor={i => i.id}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={<Text style={[font.muted, { padding: spacing.lg }]}>Không tìm thấy từ phù hợp.</Text>}
          renderItem={({ item }) => (
            <Pressable onPress={() => onPick(item)} style={styles.row} accessibilityRole="button">
              <View style={{ flex: 1 }}>
                <Text style={font.h3}>{item.word} <Text style={styles.ipa}>{item.ipa}</Text></Text>
                <Text style={font.muted}>{item.meaning}</Text>
              </View>
              <Text style={styles.topic}>{topicLabel(item.topic)}</Text>
            </Pressable>
          )}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: spacing.lg },
  close: { color: colors.primary, fontWeight: '700', fontSize: 16 },
  search: { marginHorizontal: spacing.lg, marginBottom: spacing.sm, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 15 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  ipa: { color: colors.primary, fontWeight: '400', fontSize: 13 },
  topic: { fontSize: 12, color: colors.textMuted },
});
