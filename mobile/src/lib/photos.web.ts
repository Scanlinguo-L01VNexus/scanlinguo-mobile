// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
/**
 * Bản WEB của photos.ts: trình duyệt không có expo-file-system, và địa chỉ blob: của ảnh mất sau khi tải lại trang.
 * Vì vậy ảnh được thu nhỏ (cạnh dài tối đa 480 px), nén JPEG rồi lưu dạng data URL ngay trong thẻ
 * (localStorage, giới hạn ~5 MB ≈ 80–150 thẻ – đủ cho chạy thử/kiểm thử trên máy tính).
 */
const MAX_SIDE = 480;

export function persistPhoto(sourceUri: string, _cardId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(sourceUri);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.7));
    };
    img.onerror = () => reject(new Error('Không đọc được ảnh'));
    img.src = sourceUri;
  });
}

const DATA_URL = /^data:([\w/+.-]+);base64,/;

/** Ảnh trên web đã được thu nhỏ khi lưu (data URL), chỉ cần bỏ tiền tố để gửi base64. */
export async function preparePhotoForUpload(uri: string): Promise<string> {
  const dataUrl = DATA_URL.test(uri) ? uri : await persistPhoto(uri, '');
  return dataUrl.replace(DATA_URL, '');
}

/** Ảnh tải về (có thể là ảnh 960 px chụp trên điện thoại) được thu nhỏ lại 480 px cho vừa localStorage. */
export function savePhotoFromBase64(base64: string, cardId: string, mime: string): Promise<string> {
  return persistPhoto(`data:${mime};base64,${base64}`, cardId);
}

// Ảnh nằm trong dữ liệu thẻ nên xóa thẻ là xóa ảnh
export function deletePhoto(_uri: string) {}
export function deleteAllPhotos() {}
