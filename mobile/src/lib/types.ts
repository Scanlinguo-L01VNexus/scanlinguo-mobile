// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { TopicId } from '../data/dictionary';

export type ReviewStatus = 'new' | 'remembered' | 'forgotten';

export type Flashcard = {
  id: string;
  word: string;
  ipa: string;
  meaning: string;
  example: string;
  exampleVi: string;
  topic: TopicId | 'other';
  dictionaryId: string | null;
  photoUri: string;
  status: ReviewStatus;
  reviewCount: number;
  rememberedCount: number;
  createdAt: string;
  lastReviewedAt: string | null;
  remoteId: string | null;
  /** true khi bản trên server cần cập nhật (offline-first) */
  dirty: boolean;
  /** true khi ảnh trên máy chưa được tải lên tài khoản (thẻ cũ chưa có trường này: xem needsPhotoUpload) */
  photoPending?: boolean;
  /** photoUpdatedAt của ảnh trên server mà ảnh trên máy đang khớp */
  photoVersion?: string | null;
};

export type ReviewAnswer = { cardId: string; remembered: boolean; at: string };

export type ActivityLog = {
  /** Ngày (YYYY-MM-DD, giờ địa phương) có hoạt động học */
  days: string[];
  answers: ReviewAnswer[];
};
