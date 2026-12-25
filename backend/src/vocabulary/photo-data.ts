// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { BadRequestException, PayloadTooLargeException } from '@nestjs/common';
import { PhotoMime } from '../database/entities';
import { MAX_PHOTO_BYTES } from './dto/upload-photo.dto';

/** Nhận diện định dạng qua byte đầu file, không tin vào tiền tố do client gửi. */
function sniff(buf: Buffer): PhotoMime | null {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

/** Kiểm tra và chuẩn hóa ảnh base64: trả về base64 sạch, định dạng và kích thước thật. */
export function parsePhoto(input: string): { data: string; mime: PhotoMime; size: number } {
  const base64 = input.replace(/^data:[\w/+.-]+;base64,/, '').replace(/\s/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) throw new BadRequestException('Ảnh phải ở dạng base64');
  const buf = Buffer.from(base64, 'base64');
  if (buf.length > MAX_PHOTO_BYTES) throw new PayloadTooLargeException(`Ảnh vượt quá ${MAX_PHOTO_BYTES / 1024} KB`);
  const mime = sniff(buf);
  if (!mime) throw new BadRequestException('Chỉ nhận ảnh JPEG, PNG hoặc WebP');
  return { data: buf.toString('base64'), mime, size: buf.length };
}
