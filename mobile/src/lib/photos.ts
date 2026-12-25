// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Ảnh gửi lên tài khoản: cạnh dài tối đa 960 px, JPEG (khoảng 80–150 KB; server nhận tối đa 500 KB). */
const UPLOAD_MAX_SIDE = 960;
const UPLOAD_MAX_BYTES = 450 * 1024;

const dir = () => new Directory(Paths.document, 'flashcards');

/** Sao chép ảnh vừa chụp (thư mục cache) sang thư mục lưu trữ bền vững của app. */
export async function persistPhoto(sourceUri: string, cardId: string): Promise<string> {
  const folder = dir();
  if (!folder.exists) folder.create({ intermediates: true });
  const ext = sourceUri.split('?')[0].split('.').pop()?.toLowerCase() === 'png' ? 'png' : 'jpg';
  const target = new File(folder, `${cardId}.${ext}`);
  if (target.exists) target.delete();
  new File(sourceUri).copy(target);
  return target.uri;
}

/** Thu nhỏ + nén ảnh trên máy thành JPEG base64 để tải lên. Ảnh gốc trên máy giữ nguyên. */
export async function preparePhotoForUpload(uri: string): Promise<string> {
  const original = await ImageManipulator.manipulate(uri).renderAsync();
  const scale = Math.min(1, UPLOAD_MAX_SIDE / Math.max(original.width, original.height));
  const image = scale < 1
    ? await ImageManipulator.manipulate(uri)
      .resize({ width: Math.round(original.width * scale), height: Math.round(original.height * scale) })
      .renderAsync()
    : original;
  try {
    for (const compress of [0.7, 0.5, 0.35]) {
      const out = await image.saveAsync({ format: SaveFormat.JPEG, compress, base64: true });
      if (out.base64 && (out.base64.length * 3) / 4 <= UPLOAD_MAX_BYTES) return out.base64;
    }
    throw new Error('Ảnh quá lớn để tải lên');
  } finally {
    original.release();
    if (image !== original) image.release();
  }
}

/** Lưu ảnh tải về từ tài khoản vào bộ nhớ của app. Tên file đổi theo lần tải để Image không dùng ảnh cũ trong cache. */
export async function savePhotoFromBase64(base64: string, cardId: string, mime: string): Promise<string> {
  const folder = dir();
  if (!folder.exists) folder.create({ intermediates: true });
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const file = new File(folder, `${cardId}-${Date.now()}.${ext}`);
  file.create({ overwrite: true });
  file.write(base64, { encoding: 'base64' });
  return file.uri;
}

export function deletePhoto(uri: string) {
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // ảnh đã bị xóa trước đó
  }
}

export function deleteAllPhotos() {
  try {
    const folder = dir();
    if (folder.exists) folder.delete();
  } catch {
    // bỏ qua
  }
}
