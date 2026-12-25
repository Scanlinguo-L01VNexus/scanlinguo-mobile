// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Flashcard } from './types';

/**
 * Thứ tự ôn tập: thẻ “Chưa nhớ” trước, rồi thẻ mới, rồi thẻ đã nhớ lâu nhất chưa ôn.
 * Đơn giản hơn lặp lại ngắt quãng đầy đủ (ngoài phạm vi MVP) nhưng ưu tiên đúng từ cần ôn.
 */
export function buildQueue(cards: Flashcard[], limit = 20): Flashcard[] {
  const rank = (c: Flashcard) => (c.status === 'forgotten' ? 0 : c.status === 'new' ? 1 : 2);
  const last = (c: Flashcard) => (c.lastReviewedAt ? Date.parse(c.lastReviewedAt) : 0);
  return [...cards].sort((a, b) => rank(a) - rank(b) || last(a) - last(b)).slice(0, limit);
}

export function applyAnswer(card: Flashcard, remembered: boolean, at = new Date().toISOString()): Flashcard {
  return {
    ...card,
    status: remembered ? 'remembered' : 'forgotten',
    reviewCount: card.reviewCount + 1,
    rememberedCount: card.rememberedCount + (remembered ? 1 : 0),
    lastReviewedAt: at,
    dirty: true,
  };
}
