// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { uuid } from './id';
import { storage } from './storage';

let cached: string | null = null;

/** Mã thiết bị ẩn danh: không chứa thông tin cá nhân, chỉ để tách dữ liệu và đếm người dùng quay lại. */
export async function getDeviceId(): Promise<string> {
  if (cached) return cached;
  let id = await storage.getItem('device');
  if (!id) {
    id = uuid();
    await storage.setItem('device', id);
  }
  cached = id;
  return id;
}
