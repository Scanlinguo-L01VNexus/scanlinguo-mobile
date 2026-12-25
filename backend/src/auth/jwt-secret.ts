// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { Logger } from '@nestjs/common';

const DEV_SECRET = 'scanlinguo-dev-secret-change-me';

/** Khóa ký JWT. Bắt buộc đặt JWT_SECRET khi chạy production (Render tự sinh qua render.yaml). */
export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Thiếu biến môi trường JWT_SECRET');
  }
  new Logger('Auth').warn('Chưa đặt JWT_SECRET, đang dùng khóa mặc định cho môi trường phát triển.');
  return DEV_SECRET;
}

export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '30d';
