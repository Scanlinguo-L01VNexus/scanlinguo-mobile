// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { requireOptionalNativeModule } from 'expo-modules-core';

export type DetectedLabel = { text: string; confidence: number; index: number };

type ObjectLabelerNative = {
  labelImageAsync(uri: string, minConfidence: number): Promise<DetectedLabel[]>;
};

// null khi chạy trong Expo Go / web (không có native code) -> app chuyển sang chế độ chọn thủ công
const native = requireOptionalNativeModule<ObjectLabelerNative>('ObjectLabeler');

export const isLabelerAvailable = native != null;

export async function labelImage(uri: string, minConfidence = 0.45): Promise<DetectedLabel[]> {
  if (!native) throw new Error('ObjectLabeler native module is not available in this build');
  return native.labelImageAsync(uri, minConfidence);
}
