// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { adoptGuestActivity, adoptGuestCards } from './merge';
import { deletePhoto } from './photos';
import { storage } from './storage';
import { ActivityLog, Flashcard } from './types';

export type Library = { cards: Flashcard[]; activity: ActivityLog };

/**
 * Đọc kho thẻ trên máy của một tài khoản (null = dùng không cần tài khoản).
 * Mỗi tài khoản có kho riêng nên đổi tài khoản không trộn thẻ. Thẻ tạo khi chưa đăng nhập được chuyển
 * vào tài khoản đăng nhập đầu tiên sau đó, rồi xóa khỏi kho khách để không lọt sang tài khoản khác.
 */
export async function loadLibrary(userId: string | null): Promise<Library> {
  const [cards, activity] = await Promise.all([storage.loadCards(userId), storage.loadActivity(userId)]);
  if (!userId) return { cards, activity };

  const [guestCards, guestActivity, guestDeletes] = await Promise.all([
    storage.loadCards(null), storage.loadActivity(null), storage.loadPendingDeletes(null),
  ]);
  if (!guestCards.length && !guestActivity.days.length && !guestDeletes.length) return { cards, activity };

  const adopted = adoptGuestCards(cards, guestCards);
  const next: Library = { cards: adopted.cards, activity: adoptGuestActivity(activity, guestActivity) };
  try {
    // Ghi vào tài khoản trước rồi mới xóa kho khách: app bị tắt giữa chừng cũng không mất thẻ
    await storage.saveCards(userId, next.cards);
    await storage.saveActivity(userId, next.activity);
    if (guestDeletes.length) {
      await storage.savePendingDeletes(userId, [...new Set([...(await storage.loadPendingDeletes(userId)), ...guestDeletes])]);
    }
    await storage.clearGuest();
    adopted.duplicates.forEach(c => c.photoUri && deletePhoto(c.photoUri));
  } catch {
    // Hết bộ nhớ: giữ nguyên kho khách, lần mở app sau sẽ chuyển lại
  }
  return next;
}
