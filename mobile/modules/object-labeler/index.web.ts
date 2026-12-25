// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/**
 * Bản WEB của mô-đun nhận diện: ML Kit chỉ có trên Android, nên trình duyệt dùng TensorFlow.js + MobileNet v2
 * (1000 lớp ImageNet), chạy ngay trong trình duyệt, ảnh không gửi lên máy chủ.
 * Metro tự chọn file này thay cho index.ts khi chạy `npm run web`.
 */
import type { MobileNet } from '@tensorflow-models/mobilenet';
import { predictionsToLabels } from '../../src/lib/imagenet';

export type DetectedLabel = { text: string; confidence: number; index: number };

export const isLabelerAvailable = true;

let modelPromise: Promise<MobileNet> | null = null;

/** Tải model một lần (~14 MB, lần sau trình duyệt dùng cache). */
function loadModel(): Promise<MobileNet> {
  if (!modelPromise) {
    modelPromise = (async () => {
      const tf = await import('@tensorflow/tfjs');
      await tf.ready();
      const mobilenet = await import('@tensorflow-models/mobilenet');
      return mobilenet.load({ version: 2, alpha: 1.0 });
    })().catch(err => {
      modelPromise = null; // cho phép thử lại khi mất mạng
      throw new Error('Không tải được model nhận diện (cần Internet ở lần đầu). ' + (err?.message ?? ''));
    });
  }
  return modelPromise;
}

function loadImage(uri: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không đọc được ảnh'));
    img.src = uri;
  });
}

export async function labelImage(uri: string, minConfidence = 0.05): Promise<DetectedLabel[]> {
  const [model, img] = await Promise.all([loadModel(), loadImage(uri)]);
  if (isTooDark(img)) throw Object.assign(new Error('Image is too dark to recognize'), { code: 'ERR_TOO_DARK' });
  const preds = await model.classify(img, 5);
  return predictionsToLabels(preds).filter(l => l.confidence >= minConfidence);
}

/** Ảnh gần như đen (webcam chưa sẵn sàng, bịt ống kính) -> không nhận diện, tránh đoán bừa. */
function isTooDark(img: HTMLImageElement): boolean {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.drawImage(img, 0, 0, 32, 32);
  const d = ctx.getImageData(0, 0, 32, 32).data;
  let sum = 0;
  for (let i = 0; i < d.length; i += 4) sum += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
  return sum / (d.length / 4) < 18;
}

export async function isTooDarkAsync(uri: string): Promise<boolean> {
  try {
    return isTooDark(await loadImage(uri));
  } catch {
    return false;
  }
}

/** Gọi sớm (vd. khi mở màn hình Quét) để lúc chụp không phải chờ tải model. */
export function preloadLabeler() {
  void loadModel().catch(() => undefined);
}
