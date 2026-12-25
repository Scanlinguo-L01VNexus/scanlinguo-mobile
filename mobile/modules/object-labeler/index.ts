// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { requireOptionalNativeModule } from 'expo-modules-core';

export type DetectedLabel = { text: string; confidence: number; index: number };

type ObjectLabelerNative = {
  labelImageAsync(uri: string, minConfidence: number): Promise<DetectedLabel[]>;
  isTooDarkAsync(uri: string): Promise<boolean>;
};

// null khi chạy trong Expo Go (không có native code; bản web dùng index.web.ts) -> app chuyển sang chế độ chọn thủ công
const native = requireOptionalNativeModule<ObjectLabelerNative>('ObjectLabeler');

export const isLabelerAvailable = native != null;

export async function labelImage(uri: string, minConfidence = 0.45): Promise<DetectedLabel[]> {
  if (!native) throw new Error('ObjectLabeler native module is not available in this build');
  return native.labelImageAsync(uri, minConfidence);
}

/** Trên Android model ML Kit đã có sẵn trong APK, không cần tải trước. */
export function preloadLabeler() {}

/** Ảnh gần như đen? (lỗi kiểm tra -> coi như không tối để không chặn người dùng) */
export async function isTooDarkAsync(uri: string): Promise<boolean> {
  if (!native) return false;
  try {
    return await native.isTooDarkAsync(uri);
  } catch {
    return false;
  }
}
