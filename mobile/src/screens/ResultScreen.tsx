// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { isLabelerAvailable, labelImage } from '../../modules/object-labeler';
import { KeyboardAvoider, useKeyboardVisible } from '../components/KeyboardAvoider';
import { Button, Card, Chip, SpeakerButton } from '../components/ui';
import WordPicker from '../components/WordPicker';
import { DictionaryEntry } from '../data/dictionary';
import { track } from '../lib/analytics';
import { Candidate, Label, matchLabels } from '../lib/matching';
import { speak } from '../lib/speech';
import { RootScreenProps } from '../navigation/types';
import { useCards } from '../state/CardsContext';
import { colors, font, radius, spacing } from '../theme';

type State =
  | { kind: 'loading' }
  | { kind: 'match'; entry: DictionaryEntry; confidence: number | null; alternatives: Candidate[]; source: 'mlkit' | 'manual'; uncertain?: boolean }
  | { kind: 'unsupported'; label: string }
  | { kind: 'none'; dark?: boolean }
  | { kind: 'error'; message: string }
  | { kind: 'manual' };

export default function ResultScreen({ navigation, route }: RootScreenProps<'Result'>) {
  const { photoUri, startedAt } = route.params;
  const { addCard, findDuplicate } = useCards();
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [picker, setPicker] = useState(false);
  const [customMeaning, setCustomMeaning] = useState('');
  const [saving, setSaving] = useState(false);
  const [rawLabels, setRawLabels] = useState<Label[]>([]);

  // Ô nhập nghĩa nằm cuối trang: cuộn xuống khi bàn phím hiện
  const keyboardVisible = useKeyboardVisible();
  const scrollRef = useRef<ScrollView>(null);
  useEffect(() => {
    if (!keyboardVisible || picker) return;
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 120);
    return () => clearTimeout(timer);
  }, [keyboardVisible, picker]);

  const recognize = useCallback(async () => {
    if (!isLabelerAvailable) {
      // Expo Go / web: không có ML Kit, chuyển sang tự chọn từ
      setState({ kind: 'manual' });
      return;
    }
    setState({ kind: 'loading' });
    const t0 = Date.now();
    try {
      const labels = await labelImage(photoUri);
      const latencyMs = Date.now() - t0;
      setRawLabels([...labels].sort((a, b) => b.confidence - a.confidence).slice(0, 4));
      const result = matchLabels(labels);
      if (result.kind === 'match') {
        setState({ kind: 'match', entry: result.best.entry, confidence: result.best.confidence, alternatives: result.alternatives, source: 'mlkit', uncertain: !result.confident });
        void track('recognition_success', { latencyMs, word: result.best.entry.id, confidence: Math.round(result.best.confidence * 100) / 100, confident: result.confident });
      } else if (result.kind === 'unsupported') {
        setState({ kind: 'unsupported', label: result.label });
        void track('recognition_unsupported', { latencyMs, label: result.label.toLowerCase() });
      } else {
        setState({ kind: 'none' });
        void track('recognition_failed', { latencyMs, labels: labels.length });
      }
    } catch (err) {
      if ((err as { code?: string })?.code === 'ERR_TOO_DARK') {
        setState({ kind: 'none', dark: true });
        void track('recognition_failed', { error: 'too_dark' });
        return;
      }
      setState({ kind: 'error', message: err instanceof Error ? err.message : 'Lỗi không xác định' });
      void track('recognition_failed', { error: 'exception' });
    }
  }, [photoUri]);

  useEffect(() => { void recognize(); }, [recognize]);

  const choose = (entry: DictionaryEntry) => {
    setPicker(false);
    setState(prev => ({
      kind: 'match', entry, confidence: null, source: 'manual',
      alternatives: prev.kind === 'match' ? prev.alternatives.filter(a => a.entry.id !== entry.id) : [],
    }));
  };

  const scanAgain = () => {
    void track('flashcard_discarded', { state: state.kind });
    navigation.replace('Scan');
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      const base = state.kind === 'match'
        ? { word: state.entry.word, ipa: state.entry.ipa, meaning: state.entry.meaning, example: state.entry.example, exampleVi: state.entry.exampleVi, topic: state.entry.topic, dictionaryId: state.entry.id }
        : state.kind === 'unsupported'
          ? { word: capitalize(state.label), ipa: '', meaning: customMeaning.trim(), example: '', exampleVi: '', topic: 'other' as const, dictionaryId: null }
          : null;
      if (!base) return;
      const card = await addCard({ ...base, sourcePhotoUri: photoUri });
      void track('flashcard_saved', {
        durationMs: Date.now() - startedAt,
        source: state.kind === 'match' ? state.source : 'custom',
        word: card.word.toLowerCase(),
      });
      navigation.replace('Saved', { cardId: card.id });
    } catch (err) {
      setState({ kind: 'error', message: 'Không lưu được flashcard. Bộ nhớ máy có thể đã đầy, vui lòng thử lại.' });
      void track('app_error', { where: 'save_flashcard' });
    } finally {
      setSaving(false);
    }
  };

  const duplicate = state.kind === 'match' ? findDuplicate(state.entry.word) : undefined;

  return (
    <SafeAreaView style={styles.root} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10} accessibilityLabel="Quay lại">
          <Ionicons name="chevron-back" size={26} color={colors.text} />
        </Pressable>
        <Text style={font.h3}>Kết quả nhận diện</Text>
        <View style={{ width: 26 }} />
      </View>
      <KeyboardAvoider visible={keyboardVisible}>
        <ScrollView ref={scrollRef} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View>
            <Image source={{ uri: photoUri }} style={styles.photo} accessibilityIgnoresInvertColors />
            {state.kind === 'match' && state.source === 'mlkit' && !state.uncertain && (
              <View style={styles.recognized}>
                <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                <Text style={styles.recognizedText}>Đã nhận diện vật thể</Text>
              </View>
            )}
          </View>

          {state.kind === 'loading' && (
            <View style={styles.loading}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={[font.muted, { marginTop: spacing.sm }]}>Đang nhận diện vật thể…</Text>
            </View>
          )}

          {state.kind === 'match' && (
            <>
              {state.uncertain && (
                <View style={styles.uncertain}>
                  <Ionicons name="help-circle" size={18} color={colors.warning} />
                  <Text style={styles.uncertainText}>
                    Chưa chắc chắn ({Math.round((state.confidence ?? 0) * 100)}%). Hãy kiểm tra lại: nếu không đúng, chọn từ khác bên dưới hoặc chụp lại gần hơn.
                  </Text>
                </View>
              )}
              <View style={styles.wordRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.word}>{state.entry.word}</Text>
                  <Text style={styles.ipa}>{state.entry.ipa} · Danh từ</Text>
                </View>
                <SpeakerButton onPress={() => speak(state.entry.word)} />
              </View>
              <Card style={styles.block}>
                <Text style={font.label}>NGHĨA TIẾNG VIỆT</Text>
                <Text style={styles.meaning}>{state.entry.meaning}</Text>
              </Card>
              <Card style={[styles.block, { backgroundColor: colors.primarySofter, borderColor: colors.primarySoft }]}>
                <Text style={[font.label, { color: colors.primary }]}>VÍ DỤ</Text>
                <Text style={styles.example}>{state.entry.example}</Text>
                <Text style={font.muted}>{state.entry.exampleVi}</Text>
              </Card>
              {duplicate && <Text style={styles.note}>ℹ️ Từ này đã có trong bộ thẻ. Lưu thêm sẽ tạo thẻ mới với ảnh này.</Text>}
              <Text style={[font.muted, { marginTop: spacing.md }]}>Không đúng vật thể? Chọn lại:</Text>
              <View style={styles.chips}>
                {state.alternatives.map(a => <Chip key={a.entry.id} label={a.entry.word} onPress={() => choose(a.entry)} />)}
                <Chip label="Chọn từ khác…" onPress={() => setPicker(true)} />
              </View>
            </>
          )}

          {state.kind === 'unsupported' && (
            <Card style={styles.block}>
              <Text style={font.h3}>Có thể là: {capitalize(state.label)}</Text>
              <Text style={[font.muted, { marginTop: 4 }]}>
                Từ này chưa có trong từ điển Scanlinguo. Bạn có thể tự nhập nghĩa để lưu, chọn từ khác hoặc chụp lại.
              </Text>
              <TextInput
                value={customMeaning}
                onChangeText={setCustomMeaning}
                placeholder="Nhập nghĩa tiếng Việt…"
                style={styles.input}
                maxLength={120}
                accessibilityLabel="Nghĩa tiếng Việt"
              />
              <Chip label="Chọn từ trong từ điển…" onPress={() => setPicker(true)} />
            </Card>
          )}

          {(state.kind === 'none' || state.kind === 'error') && (
            <Card style={[styles.block, { borderColor: colors.dangerSoft }]}>
              <Text style={[font.h3, { color: colors.danger }]}>
                {state.kind === 'none' ? 'Chưa nhận diện được vật thể' : 'Đã xảy ra lỗi'}
              </Text>
              <Text style={[font.muted, { marginTop: 4 }]}>
                {state.kind === 'none' && state.dark
                  ? 'Ảnh quá tối (gần như màu đen). Hãy bật đèn, kiểm tra ống kính/webcam rồi chụp lại.'
                  : state.kind === 'none'
                  ? 'Mẹo: đặt vật thể ở giữa khung, đủ ánh sáng, nền đơn giản và chụp gần hơn.'
                  : state.message}
              </Text>
              <View style={styles.chips}>
                {state.kind === 'error' && <Chip label="Thử nhận diện lại" onPress={() => void recognize()} />}
                <Chip label="Tự chọn từ…" onPress={() => setPicker(true)} />
              </View>
            </Card>
          )}

          {state.kind === 'manual' && (
            <Card style={styles.block}>
              <Text style={font.h3}>Chọn từ cho vật thể này</Text>
              <Text style={[font.muted, { marginTop: 4, marginBottom: spacing.sm }]}>
                Bản chạy thử này (Expo Go) không có mô-đun nhận diện. Hãy chọn từ phù hợp trong từ điển.
              </Text>
              <Button title="Mở từ điển" variant="secondary" onPress={() => setPicker(true)} />
            </Card>
          )}
          {rawLabels.length > 0 && (
            <Text style={styles.raw} accessibilityLabel="Nhãn mô hình nhận được">
              Mô hình thấy: {rawLabels.map(l => `${l.text} ${Math.round(l.confidence * 100)}%`).join(' · ')}
            </Text>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {(state.kind === 'match' || state.kind === 'unsupported') && (
            <Button
              title="Lưu vào Flashcard"
              onPress={save}
              loading={saving}
              disabled={state.kind === 'unsupported' && !customMeaning.trim()}
            />
          )}
          <Button title="Quét vật thể khác" variant="ghost" onPress={scanAgain} />
        </View>
      </KeyboardAvoider>
      <WordPicker visible={picker} onClose={() => setPicker(false)} onPick={choose} />
    </SafeAreaView>
  );
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  content: { padding: spacing.lg, paddingBottom: spacing.xl },
  uncertain: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start', padding: spacing.sm, marginTop: spacing.md,
    borderRadius: radius.md, backgroundColor: '#FFF7E6', borderWidth: 1, borderColor: '#FFE2A8',
  },
  uncertainText: { flex: 1, fontSize: 13, color: colors.text, lineHeight: 18 },
  raw: { marginTop: spacing.lg, fontSize: 11, color: colors.textMuted, textAlign: 'center' },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: radius.lg, backgroundColor: colors.primarySoft },
  recognized: { position: 'absolute', right: 12, bottom: 12, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  recognizedText: { color: colors.success, fontSize: 12, fontWeight: '600', marginLeft: 4 },
  loading: { alignItems: 'center', paddingVertical: spacing.xxl },
  wordRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.lg },
  word: { fontSize: 30, fontWeight: '800', color: colors.text },
  ipa: { color: colors.primary, marginTop: 2 },
  block: { marginTop: spacing.md },
  meaning: { fontSize: 18, fontWeight: '700', marginTop: 4, color: colors.text },
  example: { fontSize: 15, marginTop: 4, marginBottom: 2, color: colors.text },
  note: { marginTop: spacing.md, color: colors.textMuted, fontSize: 13 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: spacing.sm },
  input: { marginVertical: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 12, fontSize: 15, backgroundColor: colors.surface },
  footer: { paddingHorizontal: spacing.lg, paddingTop: spacing.sm, gap: 4, borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.surface },
});
