// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
export type ReviewStatus = 'new' | 'remembered' | 'forgotten';

export interface User {
  id: string;
  email: string;
  /** bcrypt hash – không bao giờ trả ra ngoài API */
  passwordHash: string;
  name?: string;
  createdAt: string;
}
export type PublicUser = Omit<User, 'passwordHash'>;

export interface Category {
  id: string; userId: string; name: string; description?: string; deviceId?: string; createdAt: string;
}
export interface Word {
  id: string; userId: string; word: string; meaning: string; example?: string; ipa?: string; topic?: string;
  reviewStatus?: ReviewStatus; categoryId: string; createdAt: string; updatedAt?: string;
  /** Thời điểm ảnh của từ được tải lên gần nhất; không có = từ chưa có ảnh */
  photoUpdatedAt?: string;
}
/** Ảnh flashcard (đã thu nhỏ trên app), tách khỏi vocabulary để danh sách từ vẫn nhẹ. */
export interface Photo {
  wordId: string; userId: string; mime: PhotoMime; data: string; size: number; updatedAt: string;
}
/** Dấu vết từ đã xóa: máy khác dùng để xóa thẻ tương ứng thay vì tải nó lên lại. */
export interface DeletedWord { id: string; userId: string; deletedAt: string; }
export const PHOTO_MIMES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export type PhotoMime = (typeof PHOTO_MIMES)[number];
export interface AppEvent {
  id: string; deviceId: string; name: string; props?: Record<string, string | number | boolean>; ts: string; receivedAt: string;
}

export interface Collections { users: User; categories: Category; vocabulary: Word; events: AppEvent; photos: Photo; deletedWords: DeletedWord; }
export type CollectionName = keyof Collections;
