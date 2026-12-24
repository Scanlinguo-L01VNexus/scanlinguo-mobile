// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { DICTIONARY, DictionaryEntry } from '../data/dictionary';

export type Label = { text: string; confidence: number };

/** Nhãn quá chung chung (bối cảnh, chất liệu, màu sắc…) không dùng làm từ vựng. */
export const GENERIC_LABELS = new Set(
  [
    'Room', 'Interior design', 'Furniture', 'Tableware', 'Drinkware', 'Kitchen', 'Home', 'House', 'Building',
    'Wood', 'Metal', 'Plastic', 'Glass', 'Ceramic', 'Porcelain', 'Fabric', 'Textile', 'Pattern', 'Font', 'Text',
    'Rectangle', 'Circle', 'Material property', 'Close-up', 'Still life', 'Photography', 'Event', 'Fun', 'Leisure',
    'Smile', 'Hand', 'Finger', 'Skin', 'Nail', 'Person', 'Selfie', 'Flesh', 'Shelf', 'Floor', 'Wall', 'Ceiling',
    'Product', 'Brand', 'Logo', 'Art', 'Design', 'Darkness', 'Light', 'Lighting', 'Shadow', 'Black', 'White',
  ].map(s => s.toLowerCase()),
);

const aliasIndex = new Map<string, DictionaryEntry>();
for (const entry of DICTIONARY) {
  for (const label of [entry.word, ...entry.labels]) {
    const key = label.toLowerCase();
    if (!aliasIndex.has(key)) aliasIndex.set(key, entry);
  }
}

export type Candidate = { entry: DictionaryEntry; label: string; confidence: number };

export type MatchResult =
  | { kind: 'match'; best: Candidate; alternatives: Candidate[] }
  | { kind: 'unsupported'; label: string; confidence: number }
  | { kind: 'none' };

/** Ngưỡng tin cậy tối thiểu để coi là nhận diện thành công. */
export const MIN_CONFIDENCE = 0.5;

/**
 * Ánh xạ danh sách nhãn của ML Kit sang từ điển Scanlinguo.
 * - match: có ít nhất một nhãn đủ tin cậy thuộc từ điển (trả kèm tối đa 2 phương án khác để người dùng chọn lại)
 * - unsupported: ML Kit nhận ra vật thể nhưng chưa có trong từ điển
 * - none: không nhận ra gì đủ tin cậy
 */
export function matchLabels(labels: Label[], minConfidence = MIN_CONFIDENCE): MatchResult {
  const sorted = [...labels].sort((a, b) => b.confidence - a.confidence);
  const candidates: Candidate[] = [];
  let firstUnknown: Label | undefined;
  for (const label of sorted) {
    const key = label.text.trim().toLowerCase();
    if (!key || GENERIC_LABELS.has(key)) continue;
    const entry = aliasIndex.get(key);
    if (entry) {
      if (!candidates.some(c => c.entry.id === entry.id)) candidates.push({ entry, label: label.text, confidence: label.confidence });
    } else if (!firstUnknown) {
      firstUnknown = label;
    }
  }
  const confident = candidates.filter(c => c.confidence >= minConfidence);
  if (confident.length) {
    return { kind: 'match', best: confident[0], alternatives: candidates.filter(c => c !== confident[0]).slice(0, 2) };
  }
  if (firstUnknown && firstUnknown.confidence >= minConfidence) {
    return { kind: 'unsupported', label: firstUnknown.text, confidence: firstUnknown.confidence };
  }
  if (candidates.length) {
    // Có ứng viên nhưng độ tin cậy thấp: vẫn đưa ra để người dùng tự xác nhận
    return { kind: 'match', best: candidates[0], alternatives: candidates.slice(1, 3) };
  }
  return { kind: 'none' };
}

/** Tìm trong từ điển theo tiếng Anh hoặc tiếng Việt (không dấu cũng được). */
export function searchDictionary(query: string): DictionaryEntry[] {
  const q = normalize(query);
  if (!q) return DICTIONARY;
  return DICTIONARY.filter(d => normalize(d.word).includes(q) || normalize(d.meaning).includes(q));
}

export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim();
}
