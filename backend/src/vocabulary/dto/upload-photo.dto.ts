// AI-assisted (Claude, xem AI_ASSISTANCE.md) – nhóm cần rà soát, kiểm chứng và cập nhật mức đóng góp.
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Ảnh tối đa sau khi giải mã (app thu nhỏ ảnh còn khoảng 50–150 KB trước khi gửi). */
export const MAX_PHOTO_BYTES = 500 * 1024;

export class UploadPhotoDto {
  @ApiProperty({
    description: 'Ảnh JPEG/PNG/WebP dạng base64, có hoặc không có tiền tố data:image/...;base64, (tối đa 500 KB sau khi giải mã)',
    example: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ...',
  })
  @IsString() @IsNotEmpty() @MaxLength(Math.ceil((MAX_PHOTO_BYTES * 4) / 3) + 64) data!: string;
}
