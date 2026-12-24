// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Directory, File, Paths } from 'expo-file-system';

const dir = () => new Directory(Paths.document, 'flashcards');

/** Sao chép ảnh vừa chụp (thư mục cache) sang thư mục lưu trữ bền vững của app. */
export function persistPhoto(sourceUri: string, cardId: string): string {
  const folder = dir();
  if (!folder.exists) folder.create({ intermediates: true });
  const ext = sourceUri.split('?')[0].split('.').pop()?.toLowerCase() === 'png' ? 'png' : 'jpg';
  const target = new File(folder, `${cardId}.${ext}`);
  if (target.exists) target.delete();
  new File(sourceUri).copy(target);
  return target.uri;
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
