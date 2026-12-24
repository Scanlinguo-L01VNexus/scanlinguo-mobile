// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { api, ApiError } from './api';
import { track } from './analytics';
import { getDeviceId } from './device';
import { storage } from './storage';
import { Flashcard } from './types';

async function ensureRemoteCategory(): Promise<string> {
  const cached = await storage.getItem('remoteCategory');
  if (cached) return cached;
  const deviceId = await getDeviceId();
  const existing = await api.listCategories(deviceId);
  const id = existing[0]?.id ?? (await api.createCategory({ name: 'Bộ thẻ của tôi', description: 'Scanlinguo app', deviceId })).id;
  await storage.setItem('remoteCategory', id);
  return id;
}

const payload = (c: Flashcard) => ({
  word: c.word, meaning: c.meaning, example: c.example || undefined, ipa: c.ipa || undefined,
  topic: c.topic, reviewStatus: c.status,
});

/**
 * Đồng bộ một chiều thiết bị → server cho các thẻ có thay đổi (offline-first).
 * Trả về danh sách thẻ đã cập nhật remoteId/dirty; thẻ lỗi giữ nguyên để thử lại.
 */
export async function syncCards(cards: Flashcard[]): Promise<{ cards: Flashcard[]; synced: number; failed: number }> {
  const pending = cards.filter(c => c.dirty);
  if (!pending.length) return { cards, synced: 0, failed: 0 };
  let categoryId: string;
  try {
    categoryId = await ensureRemoteCategory();
  } catch (err) {
    void track('sync_failed', { stage: 'category', status: err instanceof ApiError ? err.status ?? 0 : 0 });
    return { cards, synced: 0, failed: pending.length };
  }
  let synced = 0;
  let failed = 0;
  const updated = await Promise.all(
    cards.map(async card => {
      if (!card.dirty) return card;
      try {
        if (card.remoteId) {
          await api.updateWord(card.remoteId, payload(card));
          synced += 1;
          return { ...card, dirty: false };
        }
        const remote = await api.createWord({ ...payload(card), categoryId });
        synced += 1;
        return { ...card, remoteId: remote.id, dirty: false };
      } catch (err) {
        failed += 1;
        // 404: bản ghi/category trên server đã mất (Render free khởi động lại) -> tạo lại lần sau
        if (err instanceof ApiError && err.status === 404) {
          await storage.setItem('remoteCategory', '');
          return { ...card, remoteId: null };
        }
        return card;
      }
    }),
  );
  if (failed) void track('sync_failed', { stage: 'cards', failed });
  return { cards: updated, synced, failed };
}

export async function deleteRemote(card: Flashcard) {
  if (!card.remoteId) return;
  try {
    await api.deleteWord(card.remoteId);
  } catch {
    // Không chặn việc xóa trên máy nếu server lỗi
  }
}
