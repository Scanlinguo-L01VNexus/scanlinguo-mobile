// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { DICTIONARY, TopicId, TOPICS } from '../data/dictionary';
import type { RemoteWord } from './api';
import { ActivityLog, Flashcard } from './types';

const key = (word: string) => word.trim().toLowerCase();
const isTopic = (t?: string): t is TopicId => TOPICS.some(x => x.id === t);

/** Thẻ tạo trên máy khác: không có ảnh (ảnh chỉ lưu trên máy đã chụp), bổ sung câu ví dụ tiếng Việt từ từ điển. */
function fromRemote(w: RemoteWord, newId: () => string): Flashcard {
  const entry = DICTIONARY.find(d => key(d.word) === key(w.word));
  return {
    id: newId(), word: w.word, ipa: w.ipa ?? entry?.ipa ?? '', meaning: w.meaning, example: w.example ?? '',
    exampleVi: entry && (!w.example || w.example === entry.example) ? entry.exampleVi : '',
    topic: isTopic(w.topic) ? w.topic : entry?.topic ?? 'other', dictionaryId: entry?.id ?? null, photoUri: '',
    status: w.reviewStatus ?? 'new', reviewCount: 0, rememberedCount: 0, createdAt: w.createdAt,
    lastReviewedAt: null, remoteId: w.id, dirty: false, photoPending: false, photoVersion: null,
  };
}

/**
 * Gộp danh sách từ trên tài khoản vào thẻ trên máy (chạy trước khi đẩy thay đổi lên).
 * - Thẻ trên máy đang có thay đổi chưa gửi (dirty) luôn được giữ nguyên: bản trên máy thắng.
 * - Thẻ đã đồng bộ (không dirty) nhận nội dung mới nhất từ server (ví dụ vừa ôn trên máy khác).
 * - Thẻ chưa liên kết trùng chữ với một từ trên server được liên kết vào từ đó, không tạo bản trùng.
 * - Từ trên server chưa có trên máy được thêm thành thẻ mới (không có ảnh).
 * - Thẻ có remoteId nhưng server không còn: đánh dấu để tải lại lên (không bao giờ xóa dữ liệu trên máy).
 */
export function mergeRemote(
  local: Flashcard[], remote: RemoteWord[], newId: () => string, deleted: ReadonlySet<string> = new Set(),
): Flashcard[] {
  const byId = new Map(remote.map(w => [w.id, w]));
  const used = new Set<string>();

  // Từ đã bị xóa trên máy khác của cùng tài khoản: xóa thẻ ở máy này (kể cả khi thẻ có thay đổi chưa gửi)
  const merged = local.filter(card => !isDeletedRemotely(card, deleted)).map(card => {
    if (!card.remoteId) return card;
    const w = byId.get(card.remoteId);
    // Không có trên server mà cũng không nằm trong danh sách đã xóa: server mất dữ liệu -> tải thẻ lên lại
    if (!w) return { ...card, remoteId: null, dirty: true, photoPending: !!card.photoUri, photoVersion: null };
    used.add(w.id);
    if (card.dirty) return card;
    return {
      ...card, word: w.word, meaning: w.meaning, ipa: w.ipa ?? card.ipa, example: w.example ?? card.example,
      status: w.reviewStatus ?? card.status,
    };
  });

  const freeByWord = new Map<string, RemoteWord>();
  for (const w of remote) if (!used.has(w.id) && !freeByWord.has(key(w.word))) freeByWord.set(key(w.word), w);

  const linked = merged.map(card => {
    if (card.remoteId) return card;
    const w = freeByWord.get(key(card.word));
    if (!w) return card;
    freeByWord.delete(key(card.word));
    used.add(w.id);
    // Giữ nội dung + ảnh trên máy, đẩy lên server ở bước đồng bộ tiếp theo
    return { ...card, remoteId: w.id, dirty: true };
  });

  const added = remote.filter(w => !used.has(w.id)).map(w => fromRemote(w, newId));
  return [...linked, ...added];
}

export const isDeletedRemotely = (card: Flashcard, deleted: ReadonlySet<string>) =>
  !!card.remoteId && deleted.has(card.remoteId);

/**
 * Chuyển thẻ tạo khi chưa đăng nhập vào kho của tài khoản. Từ đã có trong kho của tài khoản thì giữ thẻ của tài khoản
 * (trả về trong `duplicates` để xóa file ảnh thừa).
 */
export function adoptGuestCards(own: Flashcard[], guest: Flashcard[]): { cards: Flashcard[]; duplicates: Flashcard[] } {
  const words = new Set(own.map(c => key(c.word)));
  const ids = new Set(own.map(c => c.id));
  // Cùng id: lần chuyển trước bị ngắt giữa chừng, thẻ đã nằm trong tài khoản và đang dùng chung file ảnh
  const fresh = guest.filter(c => !ids.has(c.id));
  return {
    cards: [...fresh.filter(c => !words.has(key(c.word))), ...own],
    duplicates: fresh.filter(c => words.has(key(c.word))),
  };
}

export const adoptGuestActivity = (own: ActivityLog, guest: ActivityLog): ActivityLog => ({
  days: [...new Set([...own.days, ...guest.days])].sort(),
  answers: [...own.answers, ...guest.answers].sort((a, b) => a.at.localeCompare(b.at)),
});

/** Ảnh trên máy chưa có trên tài khoản. Thẻ tạo trước v1.2 (chưa có photoPending) coi là chưa tải lên. */
export const needsPhotoUpload = (c: Flashcard) => !!c.photoUri && (c.photoPending ?? !c.photoVersion);

/** Tài khoản có ảnh mới hơn ảnh trên máy, và trên máy không có ảnh đang chờ gửi (ảnh trên máy được ưu tiên). */
export const needsPhotoDownload = (c: Flashcard, w?: Pick<RemoteWord, 'photoUpdatedAt'>) =>
  !!w?.photoUpdatedAt && w.photoUpdatedAt !== c.photoVersion && !needsPhotoUpload(c);
