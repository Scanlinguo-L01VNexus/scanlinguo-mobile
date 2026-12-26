// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { api, ApiError, RemoteWord } from './api';
import { track } from './analytics';
import { uuid } from './id';
import { isDeletedRemotely, mergeRemote, needsPhotoDownload, needsPhotoUpload } from './merge';
import { deletePhoto, preparePhotoForUpload, savePhotoFromBase64 } from './photos';
import { storage } from './storage';
import { Flashcard } from './types';

/** Category mặc định của tài khoản; lưu kèm userId để không dùng nhầm category của tài khoản trước. */
async function ensureRemoteCategory(userId: string): Promise<string> {
  const cached = await storage.getItem('remoteCategory');
  const [owner, id] = (cached ?? '').split(':');
  if (owner === userId && id) return id;
  const existing = await api.listCategories();
  const categoryId = existing[0]?.id ?? (await api.createCategory({ name: 'Bộ thẻ của tôi', description: 'Scanlinguo app' })).id;
  await storage.setItem('remoteCategory', `${userId}:${categoryId}`);
  return categoryId;
}

const forgetRemoteCategory = () => storage.setItem('remoteCategory', '');

const payload = (c: Flashcard) => ({
  word: c.word, meaning: c.meaning, example: c.example || undefined, ipa: c.ipa || undefined,
  topic: c.topic, reviewStatus: c.status,
});

/** Thử xóa lại trên server các thẻ đã xóa lúc offline; trả về các id vẫn chưa xóa được. */
async function flushPendingDeletes(userId: string): Promise<Set<string>> {
  const ids = await storage.loadPendingDeletes(userId);
  if (!ids.length) return new Set();
  const left: string[] = [];
  for (const id of ids) {
    try {
      await api.deleteWord(id);
    } catch (err) {
      if (!(err instanceof ApiError && err.status === 404)) left.push(id);
    }
  }
  await storage.savePendingDeletes(userId, left);
  return new Set(left);
}

export type SyncResult = {
  cards: Flashcard[]; synced: number; failed: number; pulled: number; photosUp: number; photosDown: number;
  /** id các thẻ trên máy đã bị xóa vì từ đó đã được xóa trên máy khác */
  removed: string[];
};

/** Id các từ đã xóa trên tài khoản. Server cũ (trước v1.2.1) chưa có danh sách này: coi như rỗng. */
async function listDeletedWords(): Promise<Set<string>> {
  try {
    return new Set((await api.listDeletedWords()).map(d => d.id));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return new Set();
    throw err;
  }
}

/**
 * Bước 3 của đồng bộ: ảnh. Làm lần lượt từng thẻ để không giữ nhiều ảnh trong bộ nhớ cùng lúc.
 * Ảnh lỗi (mạng, file hỏng) giữ nguyên trạng thái để thử lại ở lần sau, không chặn đồng bộ chữ.
 */
async function syncPhotos(cards: Flashcard[], remoteById: Map<string, RemoteWord>) {
  let up = 0;
  let down = 0;
  let failed = 0;
  const out: Flashcard[] = [];
  for (const card of cards) {
    if (!card.remoteId) {
      out.push(card);
      continue;
    }
    try {
      if (needsPhotoUpload(card)) {
        const base64 = await preparePhotoForUpload(card.photoUri);
        const res = await api.uploadPhoto(card.remoteId, base64);
        out.push({ ...card, photoPending: false, photoVersion: res.photoUpdatedAt });
        up += 1;
        continue;
      }
      if (needsPhotoDownload(card, remoteById.get(card.remoteId))) {
        const photo = await api.getPhoto(card.remoteId);
        const uri = await savePhotoFromBase64(photo.data, card.id, photo.mime);
        if (card.photoUri && card.photoUri !== uri) deletePhoto(card.photoUri);
        out.push({ ...card, photoUri: uri, photoPending: false, photoVersion: photo.photoUpdatedAt });
        down += 1;
        continue;
      }
    } catch {
      failed += 1;
    }
    out.push(card);
  }
  if (failed) void track('sync_failed', { stage: 'photos', failed });
  return { cards: out, up, down };
}

/**
 * Đồng bộ hai chiều với tài khoản (offline-first, chỉ chạy khi đã đăng nhập):
 * 1. Kéo danh sách từ trên server về và gộp vào thẻ trên máy (xem mergeRemote); thẻ đã xóa trên máy khác bị xóa.
 * 2. Đẩy các thẻ có thay đổi (dirty) lên. Thẻ lỗi giữ nguyên để thử lại lần sau.
 */
export async function syncCards(cards: Flashcard[], userId: string): Promise<SyncResult> {
  let categoryId: string;
  let working: Flashcard[];
  let remoteById = new Map<string, RemoteWord>();
  let removed: string[] = [];
  try {
    categoryId = await ensureRemoteCategory(userId);
    const pendingDeletes = await flushPendingDeletes(userId);
    // Từ đã xóa trên máy nhưng server chưa xóa xong thì không kéo về lại
    const remote = (await api.listWords()).filter(w => !pendingDeletes.has(w.id));
    const deleted = await listDeletedWords();
    removed = cards.filter(c => isDeletedRemotely(c, deleted)).map(c => c.id);
    working = mergeRemote(cards, remote, uuid, deleted);
    remoteById = new Map(remote.map(w => [w.id, w]));
  } catch (err) {
    void track('sync_failed', { stage: 'pull', status: err instanceof ApiError ? err.status ?? 0 : 0 });
    return { cards, synced: 0, failed: cards.filter(c => c.dirty).length, pulled: 0, photosUp: 0, photosDown: 0, removed: [] };
  }
  const pulled = working.length - (cards.length - removed.length);
  let synced = 0;
  let failed = 0;
  const updated = await Promise.all(
    working.map(async card => {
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
        // 404: category hoặc từ trên server đã bị xóa -> tạo lại ở lần đồng bộ sau
        if (err instanceof ApiError && err.status === 404) {
          await forgetRemoteCategory();
          return { ...card, remoteId: null, photoPending: !!card.photoUri, photoVersion: null };
        }
        return card;
      }
    }),
  );
  if (failed) void track('sync_failed', { stage: 'cards', failed });
  const photos = await syncPhotos(updated, remoteById);
  return { cards: photos.cards, synced, failed, pulled, photosUp: photos.up, photosDown: photos.down, removed };
}

export async function deleteRemote(card: Flashcard, userId: string | null) {
  if (!card.remoteId || !userId) return;
  try {
    await api.deleteWord(card.remoteId);
  } catch (err) {
    // Không chặn việc xóa trên máy; ghi lại để xóa trên server ở lần đồng bộ sau
    if (err instanceof ApiError && err.status === 404) return;
    const ids = await storage.loadPendingDeletes(userId);
    if (!ids.includes(card.remoteId)) await storage.savePendingDeletes(userId, [...ids, card.remoteId]);
  }
}
